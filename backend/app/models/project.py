import uuid
from datetime import datetime
from app.extensions import db

class Project(db.Model):
    __tablename__ = 'projects'

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, nullable=True)
    status = db.Column(
        db.Enum('Not Started', 'In Progress', 'Completed', 'Overdue', name='project_statuses'),
        nullable=False,
        default='Not Started',
        index=True
    )
    deadline = db.Column(db.Date, nullable=False, index=True)
    leader_id = db.Column(db.String(36), db.ForeignKey('users.id', ondelete='RESTRICT'), nullable=False, index=True)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    members = db.relationship('ProjectMember', backref='project', lazy='dynamic', cascade='all, delete-orphan')
    tasks = db.relationship('Task', backref='project', lazy='dynamic', cascade='all, delete-orphan')
    requests = db.relationship('Request', backref='project', lazy='dynamic', cascade='all, delete-orphan')

    def to_dict(self):
        task_list = self.tasks.all()
        task_count = len(task_list)
        completed_tasks = sum(1 for t in task_list if t.status == 'Completed')
        
        member_list = [m.to_dict() for m in self.members.all()]

        return {
            'id': self.id,
            'title': self.title,
            'description': self.description or '',
            'status': self.status,
            'deadline': self.deadline.strftime('%Y-%m-%d'),
            'createdAt': self.created_at.strftime('%Y-%m-%d'),
            'leaderId': self.leader_id,
            'members': member_list,
            'taskCount': task_count,
            'completedTasks': completed_tasks,
        }
