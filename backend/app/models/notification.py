import uuid
from datetime import datetime
from app.extensions import db

class Notification(db.Model):
    __tablename__ = 'notifications'

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = db.Column(db.String(36), db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    title = db.Column(db.String(255), nullable=False)
    body = db.Column(db.Text, nullable=False)
    type = db.Column(
        db.Enum('task', 'project', 'request', 'deadline', 'admin', 'points', name='notification_types'),
        nullable=False
    )
    is_read = db.Column(db.Boolean, nullable=False, default=False, index=True)
    link_to = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

    def to_dict(self):
        data = {
            'id': self.id,
            'userId': self.user_id,
            'title': self.title,
            'body': self.body,
            'type': self.type,
            'isRead': self.is_read,
            'createdAt': self.created_at.isoformat() + 'Z',
        }
        if self.link_to:
            data['linkTo'] = self.link_to
        return data
