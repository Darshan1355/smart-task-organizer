from app.extensions import db
from app.models.user import User
from app.models.point_history import PointHistory

class UserService:
    @staticmethod
    def get_user_by_id(user_id: str):
        return User.query.get(user_id)

    @staticmethod
    def update_user_profile(user_id: str, name: str = None, username: str = None, email: str = None):
        user = User.query.get(user_id)
        if not user:
            raise ValueError("User not found.")

        if username and username != user.username:
            existing = User.query.filter_by(username=username).first()
            if existing:
                raise ValueError("Username is already taken.")
            user.username = username

        if email and email != user.email:
            existing = User.query.filter_by(email=email).first()
            if existing:
                raise ValueError("Email is already registered.")
            user.email = email

        if name:
            user.name = name

        db.session.commit()
        return user

    @staticmethod
    def get_leaderboard():
        users = User.query.filter(User.role != 'admin')\
            .order_by(User.total_points.desc())\
            .all()
        return [u.to_dict(include_private=False) for u in users]

    @staticmethod
    def get_point_history(user_id: str):
        histories = PointHistory.query.filter_by(user_id=user_id)\
            .order_by(PointHistory.created_at.asc()).all()
        return [h.to_dict() for h in histories]
