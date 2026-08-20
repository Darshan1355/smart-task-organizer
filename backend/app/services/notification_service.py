from app.extensions import db
from app.models.notification import Notification

class NotificationService:
    @staticmethod
    def create_notification(user_id: str, title: str, body: str, type_: str, link_to: str = None):
        notif = Notification(
            user_id=user_id,
            title=title,
            body=body,
            type=type_,
            is_read=False,
            link_to=link_to
        )
        db.session.add(notif)
        db.session.commit()
        return notif

    @staticmethod
    def get_user_notifications(user_id: str, limit: int = 50):
        return Notification.query.filter_by(user_id=user_id)\
            .order_by(Notification.created_at.desc())\
            .limit(limit).all()

    @staticmethod
    def mark_as_read(notification_id: str, user_id: str):
        notif = Notification.query.filter_by(id=notification_id, user_id=user_id).first()
        if notif:
            notif.is_read = True
            db.session.commit()
        return notif

    @staticmethod
    def mark_all_as_read(user_id: str):
        Notification.query.filter_by(user_id=user_id, is_read=False)\
            .update({Notification.is_read: True}, synchronize_session=False)
        db.session.commit()
