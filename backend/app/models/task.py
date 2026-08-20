import uuid
from datetime import datetime
from app.extensions import db

class Task(db.Model):
    __tablename__ = 'tasks'

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = db.Column(db.String(36), db.ForeignKey('projects.id', ondelete='CASCADE'), nullable=False, index=True)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, nullable=True)
    status = db.Column(
        db.Enum('To Do', 'In Progress', 'Submitted', 'Completed', 'Overdue', name='task_statuses'),
        nullable=False,
        default='To Do',
        index=True
    )
    deadline = db.Column(db.Date, nullable=False, index=True)
    assignee_id = db.Column(db.String(36), db.ForeignKey('users.id', ondelete='SET NULL'), nullable=True, index=True)
    created_by = db.Column(db.String(36), db.ForeignKey('users.id', ondelete='RESTRICT'), nullable=False)
    points = db.Column(db.Integer, nullable=False, default=10)
    penalty = db.Column(db.Integer, nullable=False, default=5)
    assignment_status = db.Column(
        db.Enum('pending', 'accepted', 'declined', name='task_assignment_statuses'),
        nullable=False,
        default='accepted'
    )
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'projectId': self.project_id,
            'title': self.title,
            'description': self.description or '',
            'status': self.status,
            'deadline': self.deadline.strftime('%Y-%m-%d'),
            'assigneeId': self.assignee_id or '',
            'createdBy': self.created_by,
            'points': self.points,
            'penalty': self.penalty,
            'assignmentStatus': self.assignment_status,
            'createdAt': self.created_at.strftime('%Y-%m-%d'),
        }
