from flask import request
from flask_jwt_extended import jwt_required
from app.services.chat_service import ChatService
from app.middleware.auth_middleware import get_current_user
from app.utils.response import success_response, error_response

class ChatController:
    @staticmethod
    @jwt_required()
    def get_channels():
        current_user = get_current_user()
        channels = ChatService.get_user_channels(current_user.id)
        return success_response(data=channels)

    @staticmethod
    @jwt_required()
    def get_messages(id: str):
        current_user = get_current_user()
        limit = request.args.get('limit', 50, type=int)
        try:
            messages = ChatService.get_messages(channel_id=id, user_id=current_user.id, limit=limit)
            return success_response(data=messages)
        except PermissionError as e:
            return error_response(message=str(e), status_code=403)
        except ValueError as e:
            return error_response(message=str(e), status_code=404)

    @staticmethod
    @jwt_required()
    def send_message(id: str):
        current_user = get_current_user()
        data = request.get_json() or {}
        body = (data.get('body') or '').strip()

        if not body:
            return error_response(message="Message body cannot be empty.", status_code=400)

        try:
            msg = ChatService.send_message(channel_id=id, sender_id=current_user.id, body=body)
            return success_response(data=msg.to_dict(), status_code=201)
        except PermissionError as e:
            return error_response(message=str(e), status_code=403)
        except ValueError as e:
            return error_response(message=str(e), status_code=404)
