from app.extensions import db
from app.models.user import User
from app.models.point_history import PointHistory
from app.services.notification_service import NotificationService

class GamificationService:
    @staticmethod
    def award_points(user_id: str, points: int, reason: str, task_id: str = None, task_title: str = None):
        if points <= 0:
            return
        user = User.query.get(user_id)
        if not user:
            return

        user.total_points += points
        history = PointHistory(
            user_id=user_id,
            task_id=task_id,
            points=points,
            penalty=0,
            reason=reason
        )
        db.session.add(history)
        db.session.commit()

        # Send notification
        task_label = f' for completing "{task_title}"' if task_title else ''
        NotificationService.create_notification(
            user_id=user_id,
            title="Points earned",
            body=f"You earned {points} points{task_label}!",
            type_="points",
            link_to=f"/tasks/{task_id}" if task_id else f"/profile/{user_id}"
        )

    @staticmethod
    def apply_penalty(user_id: str, penalty: int, reason: str, task_id: str = None, task_title: str = None):
        if penalty <= 0:
            return
        user = User.query.get(user_id)
        if not user:
            return

        user.total_penalty += penalty
        history = PointHistory(
            user_id=user_id,
            task_id=task_id,
            points=0,
            penalty=penalty,
            reason=reason
        )
        db.session.add(history)
        db.session.commit()

        # Send notification
        task_label = f' for task "{task_title}"' if task_title else ''
        NotificationService.create_notification(
            user_id=user_id,
            title="Task overdue penalty",
            body=f"{task_label} is overdue. A penalty of {penalty} points has been applied.",
            type_="task",
            link_to=f"/tasks/{task_id}" if task_id else f"/profile/{user_id}"
        )
