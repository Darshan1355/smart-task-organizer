import uuid
from datetime import datetime
from app.extensions import db

class ChatChannel(db.Model):
    __tablename__ = 'chat_channels'

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    type = db.Column(db.Enum('group', 'dm', name='channel_types'), nullable=False)
    project_id = db.Column(db.String(36), db.ForeignKey('projects.id', ondelete='CASCADE'), nullable=True, index=True)
    user1_id = db.Column(db.String(36), db.ForeignKey('users.id', ondelete='CASCADE'), nullable=True)
    user2_id = db.Column(db.String(36), db.ForeignKey('users.id', ondelete='CASCADE'), nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

    messages = db.relationship('ChatMessage', backref='channel', lazy='dynamic', cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'id': self.id,
            'type': self.type,
            'projectId': self.project_id,
            'user1Id': self.user1_id,
            'user2Id': self.user2_id,
            'createdAt': self.created_at.isoformat() + 'Z',
        }

class ChatMessage(db.Model):
    __tablename__ = 'chat_messages'

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    channel_id = db.Column(db.String(36), db.ForeignKey('chat_channels.id', ondelete='CASCADE'), nullable=False, index=True)
    sender_id = db.Column(db.String(36), db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    body = db.Column(db.Text, nullable=False)
    status = db.Column(db.Enum('sent', 'pending', 'failed', name='message_statuses'), nullable=False, default='sent')
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow, index=True)

    def to_dict(self):
        return {
            'id': self.id,
            'channelId': self.channel_id,
            'senderId': self.sender_id,
            'body': self.body,
            'sentAt': self.created_at.isoformat() + 'Z',
            'status': self.status,
        }
