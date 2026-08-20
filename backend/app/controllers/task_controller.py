from datetime import datetime
from flask import request
from flask_jwt_extended import jwt_required
from app.validators.task_validator import validate_task_create, validate_task_status_update
from app.services.task_service import TaskService
from app.services.project_service import ProjectService
from app.middleware.auth_middleware import get_current_user
from app.utils.response import success_response, error_response

class TaskController:
    @staticmethod
    @jwt_required()
    def get_tasks():
        current_user = get_current_user()
        status_filter = request.args.get('status')
        search = request.args.get('search')

        tasks = TaskService.get_user_tasks(current_user.id, status_filter=status_filter, search=search)
        return success_response(data=[t.to_dict() for t in tasks])

    @staticmethod
    @jwt_required()
    def create_task(project_id: str):
        current_user = get_current_user()
        data = request.get_json() or {}

        project = ProjectService.get_project_by_id(project_id)
        if not project:
            return error_response(message="Project not found.", status_code=404)

        is_valid, errors = validate_task_create(data, project_deadline=project.deadline)
        if not is_valid:
            return error_response(message="Validation failed", status_code=422, errors=errors)

        deadline_date = datetime.strptime(data.get('deadline'), '%Y-%m-%d').date()

        try:
            task = TaskService.create_task(
                project_id=project_id,
                creator_id=current_user.id,
                title=data.get('title'),
                description=data.get('description'),
                deadline_date=deadline_date,
                assignee_id=data.get('assigneeId'),
                points=int(data.get('points', 10)),
                penalty=int(data.get('penalty', 5))
            )
            return success_response(
                data=task.to_dict(),
                message="Task created successfully!",
                status_code=201
            )
        except PermissionError as e:
            return error_response(message=str(e), status_code=403)
        except ValueError as e:
            return error_response(message=str(e), status_code=400)

    @staticmethod
    @jwt_required()
    def get_task(id: str):
        current_user = get_current_user()
        task = TaskService.get_task_by_id(id)
        if not task:
            return error_response(message="Task not found.", status_code=404)

        if current_user.role != 'admin' and task.created_by != current_user.id and task.assignee_id != current_user.id:
            project = ProjectService.get_project_by_id(task.project_id)
            member_user_ids = [m.user_id for m in project.members.all()] if project else []
            if project and project.leader_id != current_user.id and current_user.id not in member_user_ids:
                return error_response(message="Forbidden. You do not have permission to view this task.", status_code=403)

        return success_response(data=task.to_dict())

    @staticmethod
    @jwt_required()
    def update_status(id: str):
        current_user = get_current_user()
        data = request.get_json() or {}

        is_valid, errors = validate_task_status_update(data)
        if not is_valid:
            return error_response(message="Validation failed", status_code=422, errors=errors)

        new_status = data.get('status')
        try:
            task, points, penalty = TaskService.update_task_status(id, current_user.id, new_status)
            return success_response(
                data=task.to_dict(),
                message=f'Status updated to "{new_status}".',
                pointsEarned=points,
                penaltyApplied=penalty
            )
        except PermissionError as e:
            return error_response(message=str(e), status_code=403)
        except ValueError as e:
            return error_response(message=str(e), status_code=400)

    @staticmethod
    @jwt_required()
    def accept_task(id: str):
        current_user = get_current_user()
        try:
            task = TaskService.accept_task_assignment(id, current_user.id)
            return success_response(data=task.to_dict(), message="Task accepted!")
        except (ValueError, PermissionError) as e:
            return error_response(message=str(e), status_code=400)

    @staticmethod
    @jwt_required()
    def decline_task(id: str):
        current_user = get_current_user()
        try:
            task = TaskService.decline_task_assignment(id, current_user.id)
            return success_response(data=task.to_dict(), message="Task assignment declined.")
        except (ValueError, PermissionError) as e:
            return error_response(message=str(e), status_code=400)
