from flask import jsonify

def success_response(data=None, message="Success", status_code=200, **kwargs):
    """
    Format standard successful JSON response.
    """
    payload = {
        "success": True,
        "message": message
    }
    if data is not None:
        payload["data"] = data
    for k, v in kwargs.items():
        payload[k] = v
    return jsonify(payload), status_code

def error_response(message="An error occurred", status_code=400, errors=None, **kwargs):
    """
    Format standard structured error JSON response.
    """
    payload = {
        "success": False,
        "message": message
    }
    if errors is not None:
        payload["errors"] = errors
    for k, v in kwargs.items():
        payload[k] = v
    return jsonify(payload), status_code
