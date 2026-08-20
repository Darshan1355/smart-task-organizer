def test_project_crud(client, test_user):
    # Login
    login_res = client.post('/api/auth/login', json={'username': 'testuser', 'password': 'Password123!'})
    token = login_res.get_json()['data']['token']
    headers = {'Authorization': f'Bearer {token}'}

    # Create project
    create_res = client.post('/api/projects', json={
        'title': 'Test Project',
        'description': 'A project description',
        'deadline': '2026-12-31'
    }, headers=headers)
    assert create_res.status_code == 201
    proj_id = create_res.get_json()['data']['id']

    # Get project
    get_res = client.get(f'/api/projects/{proj_id}', headers=headers)
    assert get_res.status_code == 200
    assert get_res.get_json()['data']['project']['title'] == 'Test Project'

    # List projects
    list_res = client.get('/api/projects', headers=headers)
    assert list_res.status_code == 200
    assert len(list_res.get_json()['data']) == 1
