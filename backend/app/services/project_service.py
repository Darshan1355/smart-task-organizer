from datetime import datetime
from app.extensions import db
from app.models.project import Project
from app.models.project_member import ProjectMember
from app.models.task import Task
from app.models.request import Request
from app.models.user import User
from app.models.chat import ChatChannel
from app.services.notification_service import NotificationService

class ProjectService:
    @staticmethod
    def get_projects_for_user(user_id: str, search: str = None, tab: str = 'all'):
        query = Project.query.join(ProjectMember, Project.id == ProjectMember.project_id)\
                             .filter(ProjectMember.user_id == user_id)

        if search:
            query = query.filter(Project.title.ilike(f"%{search}%"))

        if tab == 'leading':
            query = query.filter(Project.leader_id == user_id)
        elif tab == 'member':
            query = query.filter(Project.leader_id != user_id)

        return query.order_by(Project.created_at.desc()).all()

    @staticmethod
    def create_project(creator_id: str, title: str, description: str, deadline_date):
        project = Project(
            title=title,
            description=description,
            status='Not Started',
            deadline=deadline_date,
            leader_id=creator_id
        )
        db.session.add(project)
        db.session.flush()

        # Add creator as project leader member
        member = ProjectMember(
            project_id=project.id,
            user_id=creator_id,
            role='leader'
        )
        db.session.add(member)

        # Automatically create group chat channel for project
        channel = ChatChannel(
            type='group',
            project_id=project.id
        )
        db.session.add(channel)

        db.session.commit()
        return project

    @staticmethod
    def get_project_by_id(project_id: str):
        return Project.query.get(project_id)

    @staticmethod
    def extend_deadline(project_id: str, leader_id: str, new_deadline_date):
        project = Project.query.get(project_id)
        if not project:
            raise ValueError("Project not found.")
        if project.leader_id != leader_id:
            raise PermissionError("Only the project leader can extend the deadline.")

        project.deadline = new_deadline_date
        db.session.commit()

        # Notify project members
        members = ProjectMember.query.filter_by(project_id=project_id).all()
        for m in members:
            if m.user_id != leader_id:
                NotificationService.create_notification(
                    user_id=m.user_id,
                    title="Project deadline extended",
                    body=f'The deadline for "{project.title}" has been extended to {new_deadline_date.strftime("%Y-%m-%d")}.',
                    type_="project",
                    link_to=f"/projects/{project_id}"
                )

        return project

    @staticmethod
    def remove_member(project_id: str, leader_id: str, target_user_id: str):
        project = Project.query.get(project_id)
        if not project:
            raise ValueError("Project not found.")
        if project.leader_id != leader_id:
            raise PermissionError("Only the project leader can remove members.")
        if target_user_id == leader_id:
            raise ValueError("Project leader cannot remove themselves.")

        member = ProjectMember.query.filter_by(project_id=project_id, user_id=target_user_id).first()
        if not member:
            raise ValueError("Member not found in project.")

        # Unassign incomplete tasks assigned to removed member
        Task.query.filter(
            Task.project_id == project_id,
            Task.assignee_id == target_user_id,
            Task.status != 'Completed'
        ).update({Task.assignee_id: None, Task.assignment_status: 'pending'}, synchronize_session=False)

        db.session.delete(member)
        db.session.commit()
        return True

    @staticmethod
    def create_join_request(project_id: str, user_id: str, message: str = None):
        project = Project.query.get(project_id)
        if not project:
            raise ValueError("Project not found.")

        # Check if already member
        existing_member = ProjectMember.query.filter_by(project_id=project_id, user_id=user_id).first()
        if existing_member:
            raise ValueError("You are already a member of this project.")

        # Check if pending request exists
        existing_req = Request.query.filter_by(
            type='project_join',
            project_id=project_id,
            from_user_id=user_id,
            status='pending'
        ).first()
        if existing_req:
            raise ValueError("A join request for this project is already pending.")

        req = Request(
            type='project_join',
            status='pending',
            from_user_id=user_id,
            to_user_id=project.leader_id,
            project_id=project_id,
            message=message
        )
        db.session.add(req)
        db.session.commit()

        requester = User.query.get(user_id)
        NotificationService.create_notification(
            user_id=project.leader_id,
            title="Join request received",
            body=f"{requester.name} wants to join {project.title}.",
            type_="request",
            link_to=f"/projects/{project_id}"
        )

        return req
