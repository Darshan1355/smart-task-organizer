from flask import Blueprint
from app.controllers.notification_controller import NotificationController

notification_bp = Blueprint('notifications', __name__, url_prefix='/api/notifications')

notification_bp.route('', methods=['GET'])(NotificationController.get_notifications)
notification_bp.route('/<string:id>/read', methods=['PATCH'])(NotificationController.mark_as_read)
notification_bp.route('/read-all', methods=['POST'])(NotificationController.mark_all_as_read)
