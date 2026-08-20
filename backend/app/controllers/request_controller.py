from flask import request
from flask_jwt_extended import jwt_required
from app.services.request_service import RequestService
from app.middleware.auth_middleware import get_current_user
from app.utils.response import success_response, error_response

class RequestController:
    @staticmethod
    @jwt_required()
    def get_requests():
        current_user = get_current_user()
        tab = request.args.get('tab', 'incoming')

        requests_list = RequestService.get_requests_for_user(current_user.id, tab=tab)
        return success_response(data=[r.to_dict() for r in requests_list])

    @staticmethod
    @jwt_required()
    def respond_to_request(id: str):
        current_user = get_current_user()
        data = request.get_json() or {}
        action = data.get('action')

        if not action or action not in ['accept', 'decline']:
            return error_response(message="Action must be 'accept' or 'decline'.", status_code=400)

        try:
            req = RequestService.respond_to_request(request_id=id, user_id=current_user.id, action=action)
            return success_response(
                data=req.to_dict(),
                message=f"Request {action}ed successfully."
            )
        except PermissionError as e:
            return error_response(message=str(e), status_code=403)
        except ValueError as e:
            return error_response(message=str(e), status_code=400)
