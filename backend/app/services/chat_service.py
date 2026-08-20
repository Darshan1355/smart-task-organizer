from app.extensions import db
from app.models.chat import ChatChannel, ChatMessage
from app.models.project import Project
from app.models.project_member import ProjectMember
from app.models.user import User

class ChatService:
    @staticmethod
    def get_user_channels(user_id: str):
        # 1. Project group channels
        user_projects = Project.query.join(ProjectMember, Project.id == ProjectMember.project_id)\
                                     .filter(ProjectMember.user_id == user_id).all()
        project_ids = [p.id for p in user_projects]
        
        group_channels = ChatChannel.query.filter(
            ChatChannel.type == 'group',
            ChatChannel.project_id.in_(project_ids)
        ).all() if project_ids else []

        # 2. DM channels where user is user1 or user2
        dm_channels = ChatChannel.query.filter(
            ChatChannel.type == 'dm',
            (ChatChannel.user1_id == user_id) | (ChatChannel.user2_id == user_id)
        ).all()

        channels_data = []

        # Format group channels
        for ch in group_channels:
            project = Project.query.get(ch.project_id)
            last_msg = ChatMessage.query.filter_by(channel_id=ch.id).order_by(ChatMessage.created_at.desc()).first()
            channels_data.append({
                'id': ch.id,
                'label': project.title if project else 'Project Group',
                'type': 'group',
                'projectId': ch.project_id,
                'lastMessage': last_msg.body if last_msg else None,
                'unread': 0
            })

        # Format DM channels
        for ch in dm_channels:
            other_id = ch.user2_id if ch.user1_id == user_id else ch.user1_id
            other_user = User.query.get(other_id) if other_id else None
            last_msg = ChatMessage.query.filter_by(channel_id=ch.id).order_by(ChatMessage.created_at.desc()).first()
            channels_data.append({
                'id': ch.id,
                'label': other_user.name if other_user else 'User',
                'type': 'dm',
                'otherUserId': other_id,
                'lastMessage': last_msg.body if last_msg else None,
                'unread': 0
            })

        return channels_data

    @staticmethod
    def is_user_in_channel(channel_id: str, user_id: str) -> bool:
        channel = db.session.get(ChatChannel, channel_id)
        if not channel:
            return False
        user = db.session.get(User, user_id)
        if user and user.role == 'admin':
            return True
        if channel.type == 'group' and channel.project_id:
            project = db.session.get(Project, channel.project_id)
            if not project:
                return False
            if project.leader_id == user_id:
                return True
            is_member = ProjectMember.query.filter_by(project_id=channel.project_id, user_id=user_id).first()
            return is_member is not None
        elif channel.type == 'dm':
            return user_id in [channel.user1_id, channel.user2_id]
        return False

    @staticmethod
    def get_messages(channel_id: str, user_id: str, limit: int = 50):
        if not ChatService.is_user_in_channel(channel_id, user_id):
            raise PermissionError("Forbidden. You are not a participant in this chat channel.")
        messages = ChatMessage.query.filter_by(channel_id=channel_id)\
            .order_by(ChatMessage.created_at.asc())\
            .limit(limit).all()
        return [m.to_dict() for m in messages]

    @staticmethod
    def send_message(channel_id: str, sender_id: str, body: str):
        channel = db.session.get(ChatChannel, channel_id)
        if not channel:
            raise ValueError("Chat channel not found.")

        if not ChatService.is_user_in_channel(channel_id, sender_id):
            raise PermissionError("Forbidden. You are not a participant in this chat channel.")

        msg = ChatMessage(
            channel_id=channel_id,
            sender_id=sender_id,
            body=body,
            status='sent'
        )
        db.session.add(msg)
        db.session.commit()
        return msg
