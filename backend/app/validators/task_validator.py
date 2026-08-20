from datetime import datetime

VALID_TASK_STATUSES = ['To Do', 'In Progress', 'Submitted', 'Completed', 'Overdue']

def validate_task_create(data: dict, project_deadline=None) -> tuple[bool, dict]:
    errors = {}
    title = (data.get('title') or '').strip()
    deadline_str = (data.get('deadline') or '').strip()
    points = data.get('points')
    penalty = data.get('penalty')

    if not title:
        errors['title'] = 'Task title is required.'

    if not deadline_str:
        errors['deadline'] = 'Task deadline is required.'
    else:
        try:
            deadline_date = datetime.strptime(deadline_str, '%Y-%m-%d').date()
            if deadline_date <= datetime.utcnow().date():
                errors['deadline'] = 'Deadline must be a future date.'
            elif project_deadline and deadline_date > project_deadline:
                errors['deadline'] = f'Task deadline ({deadline_str}) cannot exceed project deadline ({project_deadline.strftime("%Y-%m-%d")}).'
        except ValueError:
            errors['deadline'] = 'Deadline must be in YYYY-MM-DD format.'

    if points is not None:
        try:
            p = int(points)
            if p < 0:
                errors['points'] = 'Points must be non-negative.'
        except (ValueError, TypeError):
            errors['points'] = 'Points must be an integer.'

    if penalty is not None:
        try:
            pen = int(penalty)
            if pen < 0:
                errors['penalty'] = 'Penalty must be non-negative.'
        except (ValueError, TypeError):
            errors['penalty'] = 'Penalty must be an integer.'

    return (len(errors) == 0, errors)

def validate_task_status_update(data: dict) -> tuple[bool, dict]:
    errors = {}
    status = data.get('status')

    if not status:
        errors['status'] = 'Status is required.'
    elif status not in VALID_TASK_STATUSES:
        errors['status'] = f'Status must be one of: {", ".join(VALID_TASK_STATUSES)}'

    return (len(errors) == 0, errors)
