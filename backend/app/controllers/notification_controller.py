from flask import request
from flask_jwt_extended import jwt_required
from app.services.notification_service import NotificationService
from app.middleware.auth_middleware import get_current_user
from app.utils.response import success_response, error_response

class NotificationController:
    @staticmethod
    @jwt_required()
    def get_notifications():
        current_user = get_current_user()
        limit = request.args.get('limit', 50, type=int)

        notifications = NotificationService.get_user_notifications(current_user.id, limit=limit)
        unread_count = sum(1 for n in notifications if not n.is_read)

        return success_response(
            data=[n.to_dict() for n in notifications],
            unreadCount=unread_count
        )

    @staticmethod
    @jwt_required()
    def mark_as_read(id: str):
        current_user = get_current_user()
        notif = NotificationService.mark_as_read(id, current_user.id)
        if not notif:
            return error_response(message="Notification not found.", status_code=404)
        return success_response(message="Notification marked as read.")

    @staticmethod
    @jwt_required()
    def mark_all_as_read():
        current_user = get_current_user()
        NotificationService.mark_all_as_read(current_user.id)
        return success_response(message="All notifications marked as read.")
