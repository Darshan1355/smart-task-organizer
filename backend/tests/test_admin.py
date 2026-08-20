def test_admin_stats_unauthorized(client, test_user):
    login_res = client.post('/api/auth/login', json={'username': 'testuser', 'password': 'Password123!'})
    token = login_res.get_json()['data']['token']
    headers = {'Authorization': f'Bearer {token}'}

    res = client.get('/api/admin/stats', headers=headers)
    assert res.status_code == 403
    assert res.get_json()['success'] is False

def test_admin_stats_authorized(client, admin_user):
    login_res = client.post('/api/auth/login', json={'username': 'adminuser', 'password': 'AdminPass123!'})
    token = login_res.get_json()['data']['token']
    headers = {'Authorization': f'Bearer {token}'}

    res = client.get('/api/admin/stats', headers=headers)
    assert res.status_code == 200
    data = res.get_json()
    assert data['success'] is True
    assert 'totalUsers' in data['data']

def test_admin_role_toggle(client, admin_user, test_user):
    login_res = client.post('/api/auth/login', json={'username': 'adminuser', 'password': 'AdminPass123!'})
    token = login_res.get_json()['data']['token']
    headers = {'Authorization': f'Bearer {token}'}

    res = client.patch(f'/api/admin/users/{test_user.id}/role', json={'role': 'admin'}, headers=headers)
    assert res.status_code == 200
    assert res.get_json()['data']['role'] == 'admin'
