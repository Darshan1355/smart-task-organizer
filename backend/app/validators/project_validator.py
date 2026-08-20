from datetime import datetime

def validate_project_create(data: dict) -> tuple[bool, dict]:
    errors = {}
    title = (data.get('title') or '').strip()
    deadline_str = (data.get('deadline') or '').strip()

    if not title:
        errors['title'] = 'Title is required.'
    elif len(title) > 255:
        errors['title'] = 'Title cannot exceed 255 characters.'

    if not deadline_str:
        errors['deadline'] = 'Deadline is required.'
    else:
        try:
            deadline_date = datetime.strptime(deadline_str, '%Y-%m-%d').date()
            if deadline_date <= datetime.utcnow().date():
                errors['deadline'] = 'Deadline must be a future date.'
        except ValueError:
            errors['deadline'] = 'Deadline must be a valid date in YYYY-MM-DD format.'

    return (len(errors) == 0, errors)

def validate_deadline_update(data: dict) -> tuple[bool, dict]:
    errors = {}
    deadline_str = (data.get('newDeadline') or data.get('deadline') or '').strip()

    if not deadline_str:
        errors['deadline'] = 'New deadline is required.'
    else:
        try:
            deadline_date = datetime.strptime(deadline_str, '%Y-%m-%d').date()
            if deadline_date <= datetime.utcnow().date():
                errors['deadline'] = 'Deadline must be a future date.'
        except ValueError:
            errors['deadline'] = 'Deadline must be a valid date in YYYY-MM-DD format.'

    return (len(errors) == 0, errors)
