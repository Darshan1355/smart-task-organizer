import os
import logging
from flask import Flask
from app.config import config_by_name
from app.extensions import db, migrate, cors, jwt, limiter
from app.routes import register_blueprints
from app.middleware.error_handler import register_error_handlers
from app.utils.response import error_response
import app.models  # Ensure models are imported for SQLAlchemy/Alembic

def create_app(config_name=None):
    if not config_name:
        config_name = os.environ.get('FLASK_ENV', 'development')

    app = Flask(__name__)
    config_obj = config_by_name.get(config_name, config_by_name['default'])
    app.config.from_object(config_obj)

    # Configure Logging
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s [%(levelname)s] %(name)s: %(message)s'
    )
    app.logger.info(f"Starting Smart Task Organizer Backend [{config_name} environment]")

    # Initialize Extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    limiter.init_app(app)

    # Configure CORS
    frontend_origin = app.config.get('FRONTEND_URL', 'http://localhost:3000')
    cors.init_app(app, resources={r"/api/*": {"origins": [frontend_origin, "http://localhost:3000", "http://127.0.0.1:3000"]}}, supports_credentials=True)

    # JWT Error Callbacks
    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return error_response(message="Token has expired. Please log in again.", status_code=401)

    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        return error_response(message="Invalid authentication token signature.", status_code=401)

    @jwt.unauthorized_loader
    def missing_token_callback(error):
        return error_response(message="Authentication token is missing.", status_code=401)

    # Security Headers Middleware
    @app.after_request
    def apply_security_headers(response):
        response.headers['X-Content-Type-Options'] = 'nosniff'
        response.headers['X-Frame-Options'] = 'DENY'
        response.headers['X-XSS-Protection'] = '1; mode=block'
        response.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin'
        return response

    # Register Blueprints & Error Handlers
    register_blueprints(app)
    register_error_handlers(app)

    @app.route('/health')
    @app.route('/api/health')
    def health_check():
        return {'status': 'healthy', 'environment': config_name}, 200

    return app
