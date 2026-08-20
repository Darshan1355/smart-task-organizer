import pytest
from app.extensions import db
from app.models.user import User
from app.models.project import Project
from app.models.project_member import ProjectMember
from app.models.chat import ChatChannel
from flask_jwt_extended import create_access_token

def get_auth_headers(client, username, password):
    res = client.post('/api/auth/login', json={'username': username, 'password': password})
    token = res.get_json()['data']['token']
    return {'Authorization': f'Bearer {token}'}

def test_security_registration_validation(client):
    # 1. Weak password
    res = client.post('/api/auth/register', json={
        'name': 'Weak Pass User',
        'username': 'weakuser',
        'email': 'weak@example.com',
        'password': '123'
    })
    assert res.status_code == 422
    assert 'password' in res.get_json()['errors']

    # 2. Valid registration
    res = client.post('/api/auth/register', json={
        'name': 'Valid User',
        'username': 'validuser',
        'email': 'valid@example.com',
        'password': 'StrongPass123!'
    })
    assert res.status_code == 201
    data = res.get_json()['data']
    assert 'token' in data
    assert 'password_hash' not in data['user']

    # 3. Duplicate username/email
    res = client.post('/api/auth/register', json={
        'name': 'Duplicate User',
        'username': 'validuser',
        'email': 'valid@example.com',
        'password': 'StrongPass123!'
    })
    assert res.status_code == 409

def test_security_login_and_auth_failures(client, test_user):
    # Wrong password
    res = client.post('/api/auth/login', json={'username': 'testuser', 'password': 'WrongPassword!'})
    assert res.status_code == 401

    # Non-existent user
    res = client.post('/api/auth/login', json={'username': 'nobody', 'password': 'Password123!'})
    assert res.status_code == 401

    # Missing auth token on protected route
    res = client.get('/api/auth/me')
    assert res.status_code == 401

    # Invalid token signature
    res = client.get('/api/auth/me', headers={'Authorization': 'Bearer invalid.jwt.token'})
    assert res.status_code == 401

def test_security_rbac_admin_enforcement(client, test_user, admin_user):
    # Member user trying to access admin endpoint -> 403 Forbidden
    headers_member = get_auth_headers(client, 'testuser', 'Password123!')
    res = client.get('/api/admin/stats', headers=headers_member)
    assert res.status_code == 403

    # Admin user accessing admin endpoint -> 200 OK
    headers_admin = get_auth_headers(client, 'adminuser', 'AdminPass123!')
    res = client.get('/api/admin/stats', headers=headers_admin)
    assert res.status_code == 200

def test_security_idor_project_access_control(client, app, test_user):
    # Create User B and User B's private project
    with app.app_context():
        user_b = User(name="User B", username="userb", email="userb@example.com", role="member")
        user_b.set_password("Password123!")
        db.session.add(user_b)
        db.session.commit()

        project = Project(
            title="User B Private Project",
            description="Secret data",
            deadline=db.func.current_date(),
            leader_id=user_b.id
        )
        db.session.add(project)
        db.session.commit()
        project_id = project.id

    # User A (testuser) tries to fetch User B's project details via IDOR
    headers_a = get_auth_headers(client, 'testuser', 'Password123!')
    res = client.get(f'/api/projects/{project_id}', headers=headers_a)
    assert res.status_code == 403
    assert 'Forbidden' in res.get_json()['message']

def test_security_idor_profile_update_prevention(client, app, test_user):
    with app.app_context():
        user_b = User(name="User B", username="userb2", email="userb2@example.com", role="member")
        user_b.set_password("Password123!")
        db.session.add(user_b)
        db.session.commit()
        user_b_id = user_b.id

    # User A tries to update User B's profile
    headers_a = get_auth_headers(client, 'testuser', 'Password123!')
    res = client.patch(f'/api/users/{user_b_id}', json={'name': 'Hacked Name'}, headers=headers_a)
    assert res.status_code == 403

def test_security_chat_channel_access_control(client, app, test_user):
    with app.app_context():
        user_b = User(name="User B", username="userb3", email="userb3@example.com", role="member")
        user_b.set_password("Password123!")
        db.session.add(user_b)
        db.session.commit()

        project = Project(title="Private Chat Project", deadline=db.func.current_date(), leader_id=user_b.id)
        db.session.add(project)
        db.session.commit()

        channel = ChatChannel(type='group', project_id=project.id)
        db.session.add(channel)
        db.session.commit()
        channel_id = channel.id

    headers_a = get_auth_headers(client, 'testuser', 'Password123!')
    # User A tries to read messages from non-member channel
    res = client.get(f'/api/chat/channels/{channel_id}/messages', headers=headers_a)
    assert res.status_code == 403

    # User A tries to post message to non-member channel
    res = client.post(f'/api/chat/channels/{channel_id}/messages', json={'body': 'Malicious message'}, headers=headers_a)
    assert res.status_code == 403

def test_security_sql_injection_resilience(client):
    # Attempt SQL injection payload in login username
    res = client.post('/api/auth/login', json={'username': "' OR '1'='1", 'password': "' OR '1'='1"})
    assert res.status_code == 401
    assert 'Invalid username or password' in res.get_json()['message']

def test_security_response_headers(client):
    res = client.get('/health')
    assert res.headers.get('X-Content-Type-Options') == 'nosniff'
    assert res.headers.get('X-Frame-Options') == 'DENY'
    assert res.headers.get('Referrer-Policy') == 'strict-origin-when-cross-origin'
