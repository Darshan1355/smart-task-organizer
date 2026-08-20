import uuid
from datetime import datetime, timedelta
from app.extensions import db
from app.models.user import User
from app.models.password_reset import PasswordReset

class AuthService:
    @staticmethod
    def register_user(name: str, username: str, password: str, email: str = None):
        # Default email if missing in signup form
        if not email:
            email = f"{username.lower()}@example.com"
        
        existing_user = User.query.filter((User.username == username) | (User.email == email)).first()
        if existing_user:
            if existing_user.username == username:
                raise ValueError("Username is already taken.")
            raise ValueError("Email is already registered.")

        user = User(
            name=name,
            username=username,
            email=email,
            role='member',
            total_points=0,
            total_penalty=0,
            is_online=True
        )
        user.set_password(password)
        db.session.add(user)
        db.session.commit()
        return user

    @staticmethod
    def authenticate_user(username: str, password: str):
        user = User.query.filter_by(username=username).first()
        if not user or not user.check_password(password):
            return None
        
        user.is_online = True
        db.session.commit()
        return user

    @staticmethod
    def logout_user(user_id: str):
        user = User.query.get(user_id)
        if user:
            user.is_online = False
            db.session.commit()

    @staticmethod
    def create_password_reset_token(identifier: str):
        user = User.query.filter((User.username == identifier) | (User.email == identifier)).first()
        if not user:
            # Silent return to avoid user enumeration
            return None

        token = str(uuid.uuid4())
        reset_entry = PasswordReset(
            user_id=user.id,
            token=token,
            expires_at=datetime.utcnow() + timedelta(hours=1),
            used=False
        )
        db.session.add(reset_entry)
        db.session.commit()
        return token

    @staticmethod
    def reset_password(token: str, new_password: str):
        reset_entry = PasswordReset.query.filter_by(token=token, used=False).first()
        if not reset_entry or reset_entry.expires_at < datetime.utcnow():
            raise ValueError("Invalid or expired password reset token.")

        user = User.query.get(reset_entry.user_id)
        if not user:
            raise ValueError("User not found.")

        user.set_password(new_password)
        reset_entry.used = True
        db.session.commit()
        return user
