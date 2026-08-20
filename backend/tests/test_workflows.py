import pytest
from app.extensions import db
from app.models.user import User
from app.models.project import Project
from app.models.project_member import ProjectMember
from app.models.task import Task
from app.models.request import Request
from app.models.chat import ChatChannel, ChatMessage
from app.models.notification import Notification

def get_auth_headers(client, username, password):
    res = client.post('/api/auth/login', json={'username': username, 'password': password})
    token = res.get_json()['data']['token']
    return {'Authorization': f'Bearer {token}'}

def test_workflow_1_register_login_dashboard_logout(client):
    # 1. Register
    reg_res = client.post('/api/auth/register', json={
        'name': 'Workflow User',
        'username': 'wfuser1',
        'email': 'wfuser1@example.com',
        'password': 'Password123!'
    })
    assert reg_res.status_code == 201

    # 2. Login
    login_res = client.post('/api/auth/login', json={
        'username': 'wfuser1',
        'password': 'Password123!'
    })
    assert login_res.status_code == 200
    token = login_res.get_json()['data']['token']
    headers = {'Authorization': f'Bearer {token}'}

    # 3. Dashboard
    dash_res = client.get('/api/dashboard/summary', headers=headers)
    assert dash_res.status_code == 200
    assert dash_res.get_json()['data']['user']['username'] == 'wfuser1'

    # 4. Logout
    logout_res = client.post('/api/auth/logout', headers=headers)
    assert logout_res.status_code == 200

def test_workflow_2_create_project_persistence(client):
    # Register & Login
    client.post('/api/auth/register', json={
        'name': 'Leader User',
        'username': 'leaderuser',
        'email': 'leader@example.com',
        'password': 'Password123!'
    })
    headers = get_auth_headers(client, 'leaderuser', 'Password123!')

    # Create Project
    create_res = client.post('/api/projects', json={
        'title': 'New E2E Project',
        'description': 'Project persistence test',
        'deadline': '2026-12-31'
    }, headers=headers)
    assert create_res.status_code == 201
    project_id = create_res.get_json()['data']['id']

    # Verify Persistence via GET
    get_res = client.get(f'/api/projects/{project_id}', headers=headers)
    assert get_res.status_code == 200
    assert get_res.get_json()['data']['project']['title'] == 'New E2E Project'

def test_workflow_3_create_project_add_member(client, app):
    # Setup Leader and Member User
    with app.app_context():
        leader = User(name="Leader", username="projleader", email="pleader@example.com", role="member")
        leader.set_password("Password123!")
        member = User(name="Member", username="projmember", email="pmember@example.com", role="member")
        member.set_password("Password123!")
        db.session.add_all([leader, member])
        db.session.commit()
        member_id = member.id

    headers = get_auth_headers(client, 'projleader', 'Password123!')
    proj_res = client.post('/api/projects', json={
        'title': 'Team Project',
        'deadline': '2026-12-31'
    }, headers=headers)
    project_id = proj_res.get_json()['data']['id']

    # Directly add member
    with app.app_context():
        pm = ProjectMember(project_id=project_id, user_id=member_id, role='member')
        db.session.add(pm)
        db.session.commit()

    # Verify membership in project details
    get_res = client.get(f'/api/projects/{project_id}', headers=headers)
    members = get_res.get_json()['data']['project']['members']
    assert any(m['userId'] == member_id for m in members)

def test_workflow_4_task_creation_and_status_update(client, app):
    with app.app_context():
        user = User(name="Task User", username="taskuser", email="tuser@example.com", role="member")
        user.set_password("Password123!")
        db.session.add(user)
        db.session.commit()
        user_id = user.id

        from datetime import datetime
        project = Project(title="Task Proj", deadline=datetime.strptime('2026-12-31', '%Y-%m-%d').date(), leader_id=user_id)
        db.session.add(project)
        db.session.commit()
        pm = ProjectMember(project_id=project.id, user_id=user_id, role='leader')
        db.session.add(pm)
        db.session.commit()
        project_id = project.id

    headers = get_auth_headers(client, 'taskuser', 'Password123!')
    task_res = client.post(f'/api/projects/{project_id}/tasks', json={
        'title': 'Implement Feature X',
        'deadline': '2026-12-31',
        'assigneeId': user_id,
        'points': 20,
        'penalty': 5
    }, headers=headers)
    assert task_res.status_code == 201, f"Task creation failed: {task_res.get_json()}"
    task_id = task_res.get_json()['data']['id']

    # Update status to Completed
    status_res = client.patch(f'/api/tasks/{task_id}/status', json={'status': 'Completed'}, headers=headers)
    assert status_res.status_code == 200
    assert status_res.get_json()['data']['status'] == 'Completed'

def test_workflow_5_task_accept_decline(client, app):
    with app.app_context():
        user = User(name="Assignee User", username="assigneeuser", email="assignee@example.com", role="member")
        user.set_password("Password123!")
        db.session.add(user)
        db.session.commit()
        user_id = user.id

        project = Project(title="Assignee Proj", deadline=db.func.current_date(), leader_id=user_id)
        db.session.add(project)
        db.session.commit()

        task = Task(
            project_id=project.id,
            created_by=user_id,
            assignee_id=user_id,
            title="Pending Task",
            deadline=db.func.current_date(),
            assignment_status='pending'
        )
        db.session.add(task)
        db.session.commit()
        task_id = task.id

    headers = get_auth_headers(client, 'assigneeuser', 'Password123!')
    accept_res = client.post(f'/api/tasks/{task_id}/accept', headers=headers)
    assert accept_res.status_code == 200
    assert accept_res.get_json()['data']['assignmentStatus'] == 'accepted'

def test_workflow_6_project_join_request_processing(client, app):
    with app.app_context():
        leader = User(name="Req Leader", username="reqleader", email="reqleader@example.com", role="member")
        leader.set_password("Password123!")
        applicant = User(name="Applicant", username="applicant", email="app@example.com", role="member")
        applicant.set_password("Password123!")
        db.session.add_all([leader, applicant])
        db.session.commit()

        project = Project(title="Open Project", deadline=db.func.current_date(), leader_id=leader.id)
        db.session.add(project)
        db.session.commit()
        project_id = project.id

    # Applicant requests to join
    headers_app = get_auth_headers(client, 'applicant', 'Password123!')
    req_res = client.post(f'/api/projects/{project_id}/join-request', json={'message': 'Please let me join'}, headers=headers_app)
    assert req_res.status_code == 200
    request_id = req_res.get_json()['data']['id']

    # Leader accepts request
    headers_leader = get_auth_headers(client, 'reqleader', 'Password123!')
    resp_res = client.patch(f'/api/requests/{request_id}', json={'action': 'accept'}, headers=headers_leader)
    assert resp_res.status_code == 200
    assert resp_res.get_json()['data']['status'] == 'accepted'

def test_workflow_7_chat_messaging_persistence(client, app):
    with app.app_context():
        user = User(name="Chatter", username="chatter", email="chatter@example.com", role="member")
        user.set_password("Password123!")
        db.session.add(user)
        db.session.commit()

        project = Project(title="Chat Proj", deadline=db.func.current_date(), leader_id=user.id)
        db.session.add(project)
        db.session.commit()

        channel = ChatChannel(type='group', project_id=project.id)
        db.session.add(channel)
        db.session.commit()
        channel_id = channel.id

    headers = get_auth_headers(client, 'chatter', 'Password123!')
    msg_res = client.post(f'/api/chat/channels/{channel_id}/messages', json={'body': 'Hello team!'}, headers=headers)
    assert msg_res.status_code == 201

    get_msg_res = client.get(f'/api/chat/channels/{channel_id}/messages', headers=headers)
    assert get_msg_res.status_code == 200
    messages = get_msg_res.get_json()['data']
    assert len(messages) >= 1
    assert messages[0]['body'] == 'Hello team!'

def test_workflow_8_notification_mark_read(client, app):
    with app.app_context():
        user = User(name="Notif User", username="notifuser", email="notif@example.com", role="member")
        user.set_password("Password123!")
        db.session.add(user)
        db.session.commit()

        notif = Notification(user_id=user.id, title="Test Notif", body="Notif Body", type="task")
        db.session.add(notif)
        db.session.commit()
        notif_id = notif.id

    headers = get_auth_headers(client, 'notifuser', 'Password123!')
    read_res = client.patch(f'/api/notifications/{notif_id}/read', headers=headers)
    assert read_res.status_code == 200

def test_workflow_9_edit_profile_persistence(client, app):
    with app.app_context():
        user = User(name="Old Name", username="oldusername", email="old@example.com", role="member")
        user.set_password("Password123!")
        db.session.add(user)
        db.session.commit()
        user_id = user.id

    headers = get_auth_headers(client, 'oldusername', 'Password123!')
    update_res = client.patch(f'/api/users/{user_id}', json={'name': 'New Name', 'email': 'new@example.com'}, headers=headers)
    assert update_res.status_code == 200

    profile_res = client.get(f'/api/users/{user_id}', headers=headers)
    assert profile_res.get_json()['data']['user']['name'] == 'New Name'

def test_workflow_10_admin_operations(client, admin_user):
    headers = get_auth_headers(client, 'adminuser', 'AdminPass123!')
    stats_res = client.get('/api/admin/stats', headers=headers)
    assert stats_res.status_code == 200
    assert 'totalUsers' in stats_res.get_json()['data']

def test_workflow_11_normal_user_admin_attempt_fails(client, test_user):
    headers = get_auth_headers(client, 'testuser', 'Password123!')
    res = client.get('/api/admin/stats', headers=headers)
    assert res.status_code == 403

def test_workflow_12_user_a_attempt_user_b_private_data_fails(client, app, test_user):
    with app.app_context():
        user_b = User(name="User B Private", username="userbpriv", email="priv@example.com", role="member")
        user_b.set_password("Password123!")
        db.session.add(user_b)
        db.session.commit()

        project = Project(title="User B Private Project", deadline=db.func.current_date(), leader_id=user_b.id)
        db.session.add(project)
        db.session.commit()
        project_id = project.id

    headers_a = get_auth_headers(client, 'testuser', 'Password123!')
    res = client.get(f'/api/projects/{project_id}', headers=headers_a)
    assert res.status_code == 403

def test_workflow_13_task_decline_assignment(client, app):
    with app.app_context():
        user = User(name="Decliner User", username="declineruser", email="decliner@example.com", role="member")
        user.set_password("Password123!")
        db.session.add(user)
        db.session.commit()
        user_id = user.id

        project = Project(title="Decline Proj", deadline=db.func.current_date(), leader_id=user_id)
        db.session.add(project)
        db.session.commit()

        task = Task(
            project_id=project.id,
            created_by=user_id,
            assignee_id=user_id,
            title="Task To Decline",
            deadline=db.func.current_date(),
            assignment_status='pending'
        )
        db.session.add(task)
        db.session.commit()
        task_id = task.id

    headers = get_auth_headers(client, 'declineruser', 'Password123!')
    decline_res = client.post(f'/api/tasks/{task_id}/decline', headers=headers)
    assert decline_res.status_code == 200
    assert decline_res.get_json()['data']['assignmentStatus'] == 'declined'

