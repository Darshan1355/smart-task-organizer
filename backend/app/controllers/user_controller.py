from flask import request
from flask_jwt_extended import jwt_required
from app.services.user_service import UserService
from app.middleware.auth_middleware import get_current_user
from app.utils.response import success_response, error_response

class UserController:
    @staticmethod
    @jwt_required()
    def get_profile(id: str):
        user = UserService.get_user_by_id(id)
        if not user:
            return error_response(message="User not found.", status_code=404)

        point_history = UserService.get_point_history(id)
        return success_response(data={
            'user': user.to_dict(include_private=True),
            'pointHistory': point_history
        })

    @staticmethod
    @jwt_required()
    def update_profile(id: str):
        current_user = get_current_user()
        if current_user.id != id and current_user.role != 'admin':
            return error_response(message="Forbidden. You can only update your own profile.", status_code=403)

        data = request.get_json() or {}
        try:
            user = UserService.update_user_profile(
                user_id=id,
                name=data.get('name'),
                username=data.get('username'),
                email=data.get('email')
            )
            return success_response(data=user.to_dict(include_private=True), message="Profile updated successfully.")
        except ValueError as e:
            return error_response(message=str(e), status_code=400)

    @staticmethod
    @jwt_required()
    def get_leaderboard():
        leaderboard = UserService.get_leaderboard()
        return success_response(data=leaderboard)
