import json

def test_health_check(client):
    response = client.get('/health')
    assert response.status_code == 200
    data = response.get_json()
    assert data['status'] == 'healthy'

def test_user_registration(client):
    response = client.post('/api/auth/register', json={
        'name': 'New User',
        'username': 'newuser',
        'email': 'new@example.com',
        'password': 'SecurePassword123!'
    })
    assert response.status_code == 201
    data = response.get_json()
    assert data['success'] is True
    assert 'token' in data['data']
    assert data['data']['user']['username'] == 'newuser'

def test_registration_validation_failure(client):
    response = client.post('/api/auth/register', json={
        'name': '',
        'username': '1234',
        'password': '123'
    })
    assert response.status_code == 422
    data = response.get_json()
    assert data['success'] is False
    assert 'errors' in data

def test_user_login(client, test_user):
    response = client.post('/api/auth/login', json={
        'username': 'testuser',
        'password': 'Password123!'
    })
    assert response.status_code == 200
    data = response.get_json()
    assert data['success'] is True
    assert 'token' in data['data']

def test_invalid_login(client, test_user):
    response = client.post('/api/auth/login', json={
        'username': 'testuser',
        'password': 'WrongPassword!'
    })
    assert response.status_code == 401
    data = response.get_json()
    assert data['success'] is False

def test_protected_me_endpoint(client, test_user):
    # Login to get token
    login_res = client.post('/api/auth/login', json={
        'username': 'testuser',
        'password': 'Password123!'
    })
    token = login_res.get_json()['data']['token']

    # Call /api/auth/me without header
    res = client.get('/api/auth/me')
    assert res.status_code == 401

    # Call /api/auth/me with header
    res = client.get('/api/auth/me', headers={'Authorization': f'Bearer {token}'})
    assert res.status_code == 200
    assert res.get_json()['data']['user']['username'] == 'testuser'
