import uuid
from datetime import datetime
from app.extensions import db

class PointHistory(db.Model):
    __tablename__ = 'point_histories'

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = db.Column(db.String(36), db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    task_id = db.Column(db.String(36), db.ForeignKey('tasks.id', ondelete='SET NULL'), nullable=True)
    points = db.Column(db.Integer, nullable=False, default=0)
    penalty = db.Column(db.Integer, nullable=False, default=0)
    reason = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow, index=True)

    def to_dict(self):
        return {
            'id': self.id,
            'userId': self.user_id,
            'taskId': self.task_id,
            'points': self.points,
            'penalty': self.penalty,
            'reason': self.reason,
            'date': self.created_at.strftime('%b'),
            'createdAt': self.created_at.isoformat() + 'Z',
        }
