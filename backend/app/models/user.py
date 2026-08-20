import uuid
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from app.extensions import db

class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = db.Column(db.String(100), nullable=False)
    username = db.Column(db.String(20), unique=True, nullable=False, index=True)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.Enum('admin', 'member', name='user_roles'), nullable=False, default='member', index=True)
    avatar_url = db.Column(db.String(500), nullable=True)
    total_points = db.Column(db.Integer, nullable=False, default=0, index=True)
    total_penalty = db.Column(db.Integer, nullable=False, default=0)
    is_online = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    led_projects = db.relationship('Project', backref='leader', lazy='dynamic', foreign_keys='Project.leader_id')
    memberships = db.relationship('ProjectMember', backref='user', lazy='dynamic', cascade='all, delete-orphan')
    tasks_assigned = db.relationship('Task', backref='assignee', lazy='dynamic', foreign_keys='Task.assignee_id')
    tasks_created = db.relationship('Task', backref='creator', lazy='dynamic', foreign_keys='Task.created_by')
    notifications = db.relationship('Notification', backref='user', lazy='dynamic', cascade='all, delete-orphan')
    point_histories = db.relationship('PointHistory', backref='user', lazy='dynamic', cascade='all, delete-orphan')

    def set_password(self, password: str):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        return check_password_hash(self.password_hash, password)

    def to_dict(self, include_private=False):
        data = {
            'id': self.id,
            'name': self.name,
            'username': self.username,
            'role': self.role,
            'avatarUrl': self.avatar_url,
            'totalPoints': self.total_points,
            'totalPenalty': self.total_penalty,
            'projectCount': self.memberships.count(),
            'joinedAt': self.created_at.strftime('%Y-%m-%d'),
            'isOnline': self.is_online,
        }
        if include_private:
            data['email'] = self.email
        return data
