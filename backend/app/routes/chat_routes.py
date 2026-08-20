from flask import Blueprint
from app.controllers.chat_controller import ChatController

chat_bp = Blueprint('chat', __name__, url_prefix='/api/chat')

chat_bp.route('/channels', methods=['GET'])(ChatController.get_channels)
chat_bp.route('/channels/<string:id>/messages', methods=['GET'])(ChatController.get_messages)
chat_bp.route('/channels/<string:id>/messages', methods=['POST'])(ChatController.send_message)
