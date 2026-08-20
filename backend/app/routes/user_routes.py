from flask import Blueprint
from app.controllers.user_controller import UserController

user_bp = Blueprint('users', __name__, url_prefix='/api/users')

user_bp.route('/leaderboard', methods=['GET'])(UserController.get_leaderboard)
user_bp.route('/<string:id>', methods=['GET'])(UserController.get_profile)
user_bp.route('/<string:id>', methods=['PATCH'])(UserController.update_profile)
