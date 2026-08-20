from flask import jsonify
from werkzeug.exceptions import HTTPException
from app.utils.response import error_response

def register_error_handlers(app):
    @app.errorhandler(400)
    def bad_request(e):
        return error_response(message=str(e.description) if hasattr(e, 'description') else "Bad request", status_code=400)

    @app.errorhandler(401)
    def unauthorized(e):
        return error_response(message="Unauthorized access. Please sign in.", status_code=401)

    @app.errorhandler(403)
    def forbidden(e):
        return error_response(message="Forbidden. You do not have permission to perform this action.", status_code=403)

    @app.errorhandler(404)
    def not_found(e):
        return error_response(message="The requested resource was not found.", status_code=404)

    @app.errorhandler(409)
    def conflict(e):
        return error_response(message=str(e.description) if hasattr(e, 'description') else "Resource conflict", status_code=409)

    @app.errorhandler(422)
    def unprocessable_entity(e):
        return error_response(message="Validation failed", status_code=422)

    @app.errorhandler(429)
    def ratelimit_handler(e):
        return error_response(message="Rate limit exceeded. Please try again later.", status_code=429)

    @app.errorhandler(HTTPException)
    def handle_http_exception(e):
        return error_response(message=e.description, status_code=e.code)

    @app.errorhandler(Exception)
    def handle_unexpected_error(e):
        app.logger.error(f"Unhandled Exception: {str(e)}", exc_info=True)
        return error_response(message="An internal server error occurred.", status_code=500)
