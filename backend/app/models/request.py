import uuid
from datetime import datetime
from app.extensions import db

class Request(db.Model):
    __tablename__ = 'requests'

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    type = db.Column(
        db.Enum('project_join', 'task_assignment', name='request_types'),
        nullable=False
    )
    status = db.Column(
        db.Enum('pending', 'accepted', 'declined', name='request_statuses'),
        nullable=False,
        default='pending',
        index=True
    )
    from_user_id = db.Column(db.String(36), db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    to_user_id = db.Column(db.String(36), db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    project_id = db.Column(db.String(36), db.ForeignKey('projects.id', ondelete='CASCADE'), nullable=True)
    task_id = db.Column(db.String(36), db.ForeignKey('tasks.id', ondelete='CASCADE'), nullable=True)
    message = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        data = {
            'id': self.id,
            'type': self.type,
            'status': self.status,
            'fromUserId': self.from_user_id,
            'toUserId': self.to_user_id,
            'createdAt': self.created_at.strftime('%Y-%m-%d'),
        }
        if self.project_id:
            data['projectId'] = self.project_id
        if self.task_id:
            data['taskId'] = self.task_id
        if self.message:
            data['message'] = self.message
        return data
