from datetime import datetime
from flask import request
from flask_jwt_extended import jwt_required
from app.validators.project_validator import validate_project_create, validate_deadline_update
from app.services.project_service import ProjectService
from app.services.task_service import TaskService
from app.services.request_service import RequestService
from app.middleware.auth_middleware import get_current_user
from app.utils.response import success_response, error_response

class ProjectController:
    @staticmethod
    @jwt_required()
    def get_projects():
        current_user = get_current_user()
        search = request.args.get('search', '')
        tab = request.args.get('tab', 'all')

        projects = ProjectService.get_projects_for_user(current_user.id, search=search, tab=tab)
        return success_response(data=[p.to_dict() for p in projects])

    @staticmethod
    @jwt_required()
    def create_project():
        current_user = get_current_user()
        data = request.get_json() or {}

        is_valid, errors = validate_project_create(data)
        if not is_valid:
            return error_response(message="Validation failed", status_code=422, errors=errors)

        deadline_date = datetime.strptime(data.get('deadline'), '%Y-%m-%d').date()
        project = ProjectService.create_project(
            creator_id=current_user.id,
            title=data.get('title'),
            description=data.get('description'),
            deadline_date=deadline_date
        )

        return success_response(
            data=project.to_dict(),
            message=f'Project "{project.title}" created successfully!',
            status_code=201
        )

    @staticmethod
    @jwt_required()
    def get_project(id: str):
        current_user = get_current_user()
        project = ProjectService.get_project_by_id(id)
        if not project:
            return error_response(message="Project not found.", status_code=404)

        member_user_ids = [m.user_id for m in project.members.all()]
        if current_user.role != 'admin' and project.leader_id != current_user.id and current_user.id not in member_user_ids:
            return error_response(message="Forbidden. You are not a member of this project.", status_code=403)

        project_tasks = [t.to_dict() for t in project.tasks.all()]
        is_leader_or_admin = current_user.role == 'admin' or project.leader_id == current_user.id
        pending_requests = [r.to_dict() for r in project.requests.filter_by(status='pending').all()] if is_leader_or_admin else []

        return success_response(data={
            'project': project.to_dict(),
            'tasks': project_tasks,
            'pendingRequests': pending_requests
        })

    @staticmethod
    @jwt_required()
    def extend_deadline(id: str):
        current_user = get_current_user()
        data = request.get_json() or {}

        is_valid, errors = validate_deadline_update(data)
        if not is_valid:
            return error_response(message="Validation failed", status_code=422, errors=errors)

        new_deadline_str = data.get('newDeadline') or data.get('deadline')
        new_deadline_date = datetime.strptime(new_deadline_str, '%Y-%m-%d').date()

        try:
            project = ProjectService.extend_deadline(id, current_user.id, new_deadline_date)
            return success_response(
                data=project.to_dict(),
                message="Deadline extended successfully. Project members have been notified."
            )
        except PermissionError as e:
            return error_response(message=str(e), status_code=403)
        except ValueError as e:
            return error_response(message=str(e), status_code=400)

    @staticmethod
    @jwt_required()
    def remove_member(id: str, user_id: str):
        current_user = get_current_user()
        try:
            ProjectService.remove_member(project_id=id, leader_id=current_user.id, target_user_id=user_id)
            return success_response(message="Member removed from project.")
        except PermissionError as e:
            return error_response(message=str(e), status_code=403)
        except ValueError as e:
            return error_response(message=str(e), status_code=400)

    @staticmethod
    @jwt_required()
    def request_join(id: str):
        current_user = get_current_user()
        data = request.get_json() or {}
        message = data.get('message')

        try:
            req = ProjectService.create_join_request(project_id=id, user_id=current_user.id, message=message)
            return success_response(data=req.to_dict(), message="Join request sent successfully!")
        except ValueError as e:
            return error_response(message=str(e), status_code=400)
