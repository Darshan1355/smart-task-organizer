from flask import Blueprint
from app.controllers.task_controller import TaskController

task_bp = Blueprint('tasks', __name__, url_prefix='/api/tasks')

task_bp.route('', methods=['GET'])(TaskController.get_tasks)
task_bp.route('/<string:id>', methods=['GET'])(TaskController.get_task)
task_bp.route('/<string:id>/status', methods=['PATCH'])(TaskController.update_status)
task_bp.route('/<string:id>/accept', methods=['POST'])(TaskController.accept_task)
task_bp.route('/<string:id>/decline', methods=['POST'])(TaskController.decline_task)
