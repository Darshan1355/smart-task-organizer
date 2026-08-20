from functools import wraps
from flask import request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.user import User
from app.models.project import Project
from app.utils.response import error_response

def get_current_user():
    user_id = get_jwt_identity()
    if not user_id:
        return None
    return db.session.get(User, user_id)

def require_admin(f):
    @wraps(f)
    @jwt_required()
    def decorated_function(*args, **kwargs):
        current_user = get_current_user()
        if not current_user or current_user.role != 'admin':
            return error_response(
                message="Access denied. Administrator privileges required.",
                status_code=403
            )
        return f(*args, **kwargs)
    return decorated_function

def require_project_leader(f):
    @wraps(f)
    @jwt_required()
    def decorated_function(*args, **kwargs):
        project_id = kwargs.get('project_id') or kwargs.get('id')
        current_user = get_current_user()
        if not project_id or not current_user:
            return error_response(message="Project ID or active session missing.", status_code=400)

        project = db.session.get(Project, project_id)
        if not project:
            return error_response(message="Project not found.", status_code=404)

        if project.leader_id != current_user.id and current_user.role != 'admin':
            return error_response(
                message="Forbidden. Only the project leader can perform this action.",
                status_code=403
            )
        return f(*args, **kwargs)
    return decorated_function

from app.models.project_member import ProjectMember

def require_project_member(f):
    @wraps(f)
    @jwt_required()
    def decorated_function(*args, **kwargs):
        project_id = kwargs.get('project_id') or kwargs.get('id')
        current_user = get_current_user()
        if not project_id or not current_user:
            return error_response(message="Project ID or active session missing.", status_code=400)

        project = db.session.get(Project, project_id)
        if not project:
            return error_response(message="Project not found.", status_code=404)

        if current_user.role == 'admin' or project.leader_id == current_user.id:
            return f(*args, **kwargs)

        is_member = ProjectMember.query.filter_by(project_id=project_id, user_id=current_user.id).first()
        if not is_member:
            return error_response(
                message="Forbidden. You are not a member of this project.",
                status_code=403
            )
        return f(*args, **kwargs)
    return decorated_function
