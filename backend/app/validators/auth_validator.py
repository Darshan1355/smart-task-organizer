import re

def validate_username(username: str) -> str:
    if not username or not username.strip():
        return 'Username is required.'
    username = username.strip()
    if len(username) > 20:
        return 'Username cannot exceed 20 characters.'
    if not re.search(r'[a-zA-Z]', username):
        return 'Username must contain at least one letter.'
    return ''

def validate_email(email: str) -> str:
    if not email or not email.strip():
        return 'Email is required.'
    email = email.strip()
    pattern = r'^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$'
    if not re.match(pattern, email):
        return 'Invalid email address format.'
    return ''

def validate_password(password: str) -> str:
    if not password:
        return 'Password is required.'
    if len(password) < 6:
        return 'Password must be at least 6 characters long.'
    if not re.search(r'[a-z]', password):
        return 'Password must include a lowercase letter.'
    if not re.search(r'[A-Z]', password):
        return 'Password must include an uppercase letter.'
    if not re.search(r'[^a-zA-Z0-9]', password):
        return 'Password must include a symbol.'
    return ''

def validate_registration(data: dict) -> tuple[bool, dict]:
    errors = {}
    name = (data.get('name') or '').strip()
    username = (data.get('username') or '').strip()
    email = (data.get('email') or '').strip()
    password = data.get('password') or ''

    if not name:
        errors['name'] = 'Full name is required.'

    u_err = validate_username(username)
    if u_err:
        errors['username'] = u_err

    if email:
        e_err = validate_email(email)
        if e_err:
            errors['email'] = e_err

    p_err = validate_password(password)
    if p_err:
        errors['password'] = p_err

    return (len(errors) == 0, errors)

def validate_login(data: dict) -> tuple[bool, dict]:
    errors = {}
    username = (data.get('username') or '').strip()
    password = data.get('password') or ''

    if not username:
        errors['username'] = 'Username is required.'
    if not password:
        errors['password'] = 'Password is required.'

    return (len(errors) == 0, errors)
