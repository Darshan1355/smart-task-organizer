from flask import request
from app.middleware.auth_middleware import require_admin, get_current_user
from app.services.admin_service import AdminService
from app.utils.response import success_response, error_response

class AdminController:
    @staticmethod
    @require_admin
    def get_stats():
        stats = AdminService.get_system_stats()
        return success_response(data=stats)

    @staticmethod
    @require_admin
    def update_user_role(id: str):
        data = request.get_json() or {}
        new_role = data.get('role')

        if not new_role or new_role not in ['admin', 'member']:
            return error_response(message="Valid role ('admin' or 'member') is required.", status_code=400)

        try:
            user = AdminService.toggle_user_role(target_user_id=id, new_role=new_role)
            return success_response(data=user.to_dict(), message=f"User role updated to {new_role}.")
        except ValueError as e:
            return error_response(message=str(e), status_code=400)

    @staticmethod
    @require_admin
    def delete_project(id: str):
        try:
            AdminService.delete_project(id)
            return success_response(message="Project deleted successfully.")
        except ValueError as e:
            return error_response(message=str(e), status_code=404)

    @staticmethod
    @require_admin
    def delete_task(id: str):
        try:
            AdminService.delete_task(id)
            return success_response(message="Task deleted successfully.")
        except ValueError as e:
            return error_response(message=str(e), status_code=404)
