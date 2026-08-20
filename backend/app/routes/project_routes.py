from flask import Blueprint
from app.controllers.project_controller import ProjectController
from app.controllers.task_controller import TaskController

project_bp = Blueprint('projects', __name__, url_prefix='/api/projects')

project_bp.route('', methods=['GET'])(ProjectController.get_projects)
project_bp.route('', methods=['POST'])(ProjectController.create_project)
project_bp.route('/<string:id>', methods=['GET'])(ProjectController.get_project)
project_bp.route('/<string:id>/deadline', methods=['PATCH'])(ProjectController.extend_deadline)
project_bp.route('/<string:id>/members/<string:user_id>', methods=['DELETE'])(ProjectController.remove_member)
project_bp.route('/<string:id>/join-request', methods=['POST'])(ProjectController.request_join)
project_bp.route('/<string:project_id>/tasks', methods=['POST'])(TaskController.create_task)
