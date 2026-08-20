from flask_jwt_extended import jwt_required
from app.middleware.auth_middleware import get_current_user
from app.services.project_service import ProjectService
from app.services.task_service import TaskService
from app.services.notification_service import NotificationService
from app.services.user_service import UserService
from app.utils.response import success_response, error_response

class DashboardController:
    @staticmethod
    @jwt_required()
    def get_summary():
        current_user = get_current_user()
        if not current_user:
            return error_response(message="User not found.", status_code=404)

        my_tasks = TaskService.get_user_tasks(current_user.id)
        my_projects = ProjectService.get_projects_for_user(current_user.id)
        notifications = NotificationService.get_user_notifications(current_user.id, limit=5)
        point_history = UserService.get_point_history(current_user.id)

        upcoming = [t.to_dict() for t in my_tasks if t.status not in ['Completed', 'Overdue']][:5]

        return success_response(data={
            'user': current_user.to_dict(include_private=True),
            'projects': [p.to_dict() for p in my_projects],
            'tasks': [t.to_dict() for t in my_tasks],
            'upcomingDeadlines': upcoming,
            'recentNotifications': [n.to_dict() for n in notifications],
            'pointHistory': point_history,
        })
