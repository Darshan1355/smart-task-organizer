from app.routes.auth_routes import auth_bp
from app.routes.dashboard_routes import dashboard_bp
from app.routes.project_routes import project_bp
from app.routes.task_routes import task_bp
from app.routes.request_routes import request_bp
from app.routes.notification_routes import notification_bp
from app.routes.chat_routes import chat_bp
from app.routes.user_routes import user_bp
from app.routes.admin_routes import admin_bp

def register_blueprints(app):
    app.register_blueprint(auth_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(project_bp)
    app.register_blueprint(task_bp)
    app.register_blueprint(request_bp)
    app.register_blueprint(notification_bp)
    app.register_blueprint(chat_bp)
    app.register_blueprint(user_bp)
    app.register_blueprint(admin_bp)
