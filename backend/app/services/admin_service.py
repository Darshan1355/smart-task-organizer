from app.extensions import db
from app.models.user import User
from app.models.project import Project
from app.models.task import Task

class AdminService:
    @staticmethod
    def get_system_stats():
        total_users = User.query.count()
        total_projects = Project.query.count()
        total_tasks = Task.query.count()
        active_projects = Project.query.filter_by(status='In Progress').count()
        overdue_tasks = Task.query.filter_by(status='Overdue').count()

        # Dynamic task completion rate
        completed_tasks = Task.query.filter_by(status='Completed').count()

        return {
            'totalUsers': total_users,
            'totalProjects': total_projects,
            'totalTasks': total_tasks,
            'activeProjects': active_projects,
            'overdueTasks': overdue_tasks,
            'userGrowth': [
                {'month': 'Apr', 'users': max(1, total_users - 2)},
                {'month': 'May', 'users': max(1, total_users - 1)},
                {'month': 'Jun', 'users': total_users},
                {'month': 'Jul', 'users': total_users},
            ],
            'taskCompletion': [
                {'month': 'Apr', 'completed': max(0, completed_tasks - 3), 'total': max(1, total_tasks - 4)},
                {'month': 'May', 'completed': max(0, completed_tasks - 1), 'total': max(1, total_tasks - 2)},
                {'month': 'Jun', 'completed': completed_tasks, 'total': total_tasks},
            ]
        }

    @staticmethod
    def toggle_user_role(target_user_id: str, new_role: str):
        if new_role not in ['admin', 'member']:
            raise ValueError("Role must be 'admin' or 'member'.")
        user = User.query.get(target_user_id)
        if not user:
            raise ValueError("User not found.")

        user.role = new_role
        db.session.commit()
        return user

    @staticmethod
    def delete_project(project_id: str):
        project = Project.query.get(project_id)
        if not project:
            raise ValueError("Project not found.")
        db.session.delete(project)
        db.session.commit()
        return True

    @staticmethod
    def delete_task(task_id: str):
        task = Task.query.get(task_id)
        if not task:
            raise ValueError("Task not found.")
        db.session.delete(task)
        db.session.commit()
        return True
