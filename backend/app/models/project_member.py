import uuid
from datetime import datetime
from app.extensions import db

class ProjectMember(db.Model):
    __tablename__ = 'project_members'
    __table_args__ = (
        db.UniqueConstraint('project_id', 'user_id', name='uq_project_user'),
    )

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = db.Column(db.String(36), db.ForeignKey('projects.id', ondelete='CASCADE'), nullable=False, index=True)
    user_id = db.Column(db.String(36), db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    role = db.Column(db.Enum('leader', 'member', name='project_member_roles'), nullable=False, default='member')
    joined_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

    def to_dict(self):
        return {
            'userId': self.user_id,
            'role': self.role,
            'joinedAt': self.joined_at.strftime('%Y-%m-%d'),
        }
