from flask import Blueprint
from app.controllers.admin_controller import AdminController

admin_bp = Blueprint('admin', __name__, url_prefix='/api/admin')

admin_bp.route('/stats', methods=['GET'])(AdminController.get_stats)
admin_bp.route('/users/<string:id>/role', methods=['PATCH'])(AdminController.update_user_role)
admin_bp.route('/projects/<string:id>', methods=['DELETE'])(AdminController.delete_project)
admin_bp.route('/tasks/<string:id>', methods=['DELETE'])(AdminController.delete_task)
