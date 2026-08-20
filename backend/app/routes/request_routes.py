from flask import Blueprint
from app.controllers.request_controller import RequestController

request_bp = Blueprint('requests', __name__, url_prefix='/api/requests')

request_bp.route('', methods=['GET'])(RequestController.get_requests)
request_bp.route('/<string:id>', methods=['PATCH'])(RequestController.respond_to_request)
