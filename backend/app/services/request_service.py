from app.extensions import db
from app.models.request import Request
from app.models.project_member import ProjectMember
from app.models.task import Task
from app.models.user import User
from app.services.notification_service import NotificationService

class RequestService:
    @staticmethod
    def get_requests_for_user(user_id: str, tab: str = 'incoming'):
        if tab == 'outgoing':
            return Request.query.filter_by(from_user_id=user_id).order_by(Request.created_at.desc()).all()
        return Request.query.filter_by(to_user_id=user_id).order_by(Request.created_at.desc()).all()

    @staticmethod
    def respond_to_request(request_id: str, user_id: str, action: str):
        if action not in ['accept', 'decline']:
            raise ValueError("Action must be 'accept' or 'decline'.")

        req = Request.query.get(request_id)
        if not req:
            raise ValueError("Request not found.")
        if req.to_user_id != user_id:
            raise PermissionError("You are not authorized to respond to this request.")
        if req.status != 'pending':
            raise ValueError(f"Request is already {req.status}.")

        req.status = 'accepted' if action == 'accept' else 'declined'

        if req.type == 'project_join' and action == 'accept':
            # Add user to project
            existing_member = ProjectMember.query.filter_by(project_id=req.project_id, user_id=req.from_user_id).first()
            if not existing_member:
                member = ProjectMember(
                    project_id=req.project_id,
                    user_id=req.from_user_id,
                    role='member'
                )
                db.session.add(member)

            NotificationService.create_notification(
                user_id=req.from_user_id,
                title="Project join request accepted",
                body="Your request to join the project was accepted!",
                type_="project",
                link_to=f"/projects/{req.project_id}"
            )

        elif req.type == 'task_assignment' and req.task_id:
            task = Task.query.get(req.task_id)
            if task:
                if action == 'accept':
                    task.assignment_status = 'accepted'
                else:
                    task.assignment_status = 'declined'
                    task.assignee_id = None

            NotificationService.create_notification(
                user_id=req.from_user_id,
                title=f"Task assignment {action}ed",
                body=f"Task assignment request was {action}ed.",
                type_="task",
                link_to=f"/tasks/{req.task_id}"
            )

        db.session.commit()
        return req
