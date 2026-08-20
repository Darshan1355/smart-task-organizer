def test_task_creation_and_status(client, test_user):
    login_res = client.post('/api/auth/login', json={'username': 'testuser', 'password': 'Password123!'})
    token = login_res.get_json()['data']['token']
    headers = {'Authorization': f'Bearer {token}'}

    # Create project
    proj_res = client.post('/api/projects', json={'title': 'Project A', 'deadline': '2026-12-31'}, headers=headers)
    proj_id = proj_res.get_json()['data']['id']

    # Create task
    task_res = client.post(f'/api/projects/{proj_id}/tasks', json={
        'title': 'Task A',
        'deadline': '2026-11-30',
        'points': 20,
        'penalty': 10
    }, headers=headers)
    assert task_res.status_code == 201
    task_id = task_res.get_json()['data']['id']

    # Update task status to Completed
    status_res = client.patch(f'/api/tasks/{task_id}/status', json={'status': 'Completed'}, headers=headers)
    assert status_res.status_code == 200
    assert status_res.get_json()['pointsEarned'] == 20
