from flask import request, current_app
from flask_jwt_extended import create_access_token, jwt_required
from app.validators.auth_validator import validate_registration, validate_login
from app.services.auth_service import AuthService
from app.middleware.auth_middleware import get_current_user
from app.utils.response import success_response, error_response
from app.extensions import limiter

class AuthController:
    @staticmethod
    @limiter.limit("10 per minute")
    def register():
        data = request.get_json() or {}
        is_valid, errors = validate_registration(data)
        if not is_valid:
            return error_response(message="Validation failed", status_code=422, errors=errors)

        try:
            user = AuthService.register_user(
                name=data.get('name'),
                username=data.get('username'),
                password=data.get('password'),
                email=data.get('email')
            )
            access_token = create_access_token(identity=user.id)
            return success_response(
                data={
                    'user': user.to_dict(include_private=True),
                    'token': access_token
                },
                message="Account created successfully!",
                status_code=201
            )
        except ValueError as e:
            return error_response(message=str(e), status_code=409)

    @staticmethod
    @limiter.limit("10 per minute")
    def login():
        data = request.get_json() or {}
        is_valid, errors = validate_login(data)
        if not is_valid:
            return error_response(message="Validation failed", status_code=422, errors=errors)

        user = AuthService.authenticate_user(
            username=data.get('username'),
            password=data.get('password')
        )
        if not user:
            return error_response(message="Invalid username or password.", status_code=401)

        access_token = create_access_token(identity=user.id)
        return success_response(
            data={
                'user': user.to_dict(include_private=True),
                'token': access_token
            },
            message="Sign in successful!"
        )

    @staticmethod
    @jwt_required()
    def logout():
        current_user = get_current_user()
        if current_user:
            AuthService.logout_user(current_user.id)
        return success_response(message="Logged out successfully.")

    @staticmethod
    @jwt_required()
    def get_me():
        current_user = get_current_user()
        if not current_user:
            return error_response(message="User not found.", status_code=404)
        return success_response(data={'user': current_user.to_dict(include_private=True)})

    @staticmethod
    @limiter.limit("5 per minute")
    def forgot_password():
        data = request.get_json() or {}
        identifier = (data.get('identifier') or '').strip()
        if not identifier:
            return error_response(message="Username or email is required.", status_code=400)

        token = AuthService.create_password_reset_token(identifier)
        resp_data = {}
        if current_app.config.get('DEBUG') or current_app.config.get('TESTING'):
            resp_data['reset_token'] = token

        return success_response(
            message="If an account with that identifier exists, a password reset link has been sent.",
            **resp_data
        )

    @staticmethod
    def reset_password():
        data = request.get_json() or {}
        token = data.get('token')
        new_password = data.get('newPassword')

        if not token or not new_password:
            return error_response(message="Reset token and new password are required.", status_code=400)

        try:
            AuthService.reset_password(token, new_password)
            return success_response(message="Password reset successfully. You may now sign in.")
        except ValueError as e:
            return error_response(message=str(e), status_code=400)
