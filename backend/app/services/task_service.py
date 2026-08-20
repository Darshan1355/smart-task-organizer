from datetime import datetime
from app.extensions import db
from app.models.task import Task
from app.models.project import Project
from app.models.project_member import ProjectMember
from app.models.request import Request
from app.models.user import User
from app.services.notification_service import NotificationService
from app.services.gamification_service import GamificationService

class TaskService:
    @staticmethod
    def get_user_tasks(user_id: str, status_filter: str = None, search: str = None):
        query = Task.query.filter_by(assignee_id=user_id)
        
        if status_filter and status_filter != 'All':
            query = query.filter_by(status=status_filter)
        if search:
            query = query.filter(Task.title.ilike(f"%{search}%"))

        return query.order_by(Task.deadline.asc()).all()

    @staticmethod
    def create_task(project_id: str, creator_id: str, title: str, description: str, deadline_date, assignee_id: str = None, points: int = 10, penalty: int = 5):
        project = Project.query.get(project_id)
        if not project:
            raise ValueError("Project not found.")

        # Ensure creator is leader or member of project
        creator_membership = ProjectMember.query.filter_by(project_id=project_id, user_id=creator_id).first()
        if not creator_membership:
            raise PermissionError("You must be a project member to create tasks.")

        assignment_status = 'pending' if (assignee_id and assignee_id != creator_id) else 'accepted'

        task = Task(
            project_id=project_id,
            title=title,
            description=description,
            status='To Do',
            deadline=deadline_date,
            assignee_id=assignee_id,
            created_by=creator_id,
            points=points,
            penalty=penalty,
            assignment_status=assignment_status
        )
        db.session.add(task)
        db.session.flush()

        # Update project status if Not Started -> In Progress
        if project.status == 'Not Started':
            project.status = 'In Progress'

        # If assigned to another user, issue assignment request & notification
        if assignee_id and assignee_id != creator_id:
            req = Request(
                type='task_assignment',
                status='pending',
                from_user_id=creator_id,
                to_user_id=assignee_id,
                project_id=project_id,
                task_id=task.id
            )
            db.session.add(req)

            creator_user = User.query.get(creator_id)
            NotificationService.create_notification(
                user_id=assignee_id,
                title="Task assigned to you",
                body=f'You have been assigned "{title}" in {project.title}.',
                type_="task",
                link_to=f"/tasks/{task.id}"
            )

        db.session.commit()
        return task

    @staticmethod
    def get_task_by_id(task_id: str):
        return Task.query.get(task_id)

    @staticmethod
    def update_task_status(task_id: str, user_id: str, new_status: str):
        task = Task.query.get(task_id)
        if not task:
            raise ValueError("Task not found.")

        if task.assignee_id != user_id:
            # Allow project leader as well
            project = Project.query.get(task.project_id)
            if not project or project.leader_id != user_id:
                raise PermissionError("Only the assignee or project leader can update task status.")

        old_status = task.status
        task.status = new_status

        # Gamification logic
        points_earned = 0
        penalty_applied = 0

        if new_status == 'Completed' and old_status != 'Completed':
            if datetime.utcnow().date() <= task.deadline:
                points_earned = task.points
                GamificationService.award_points(
                    user_id=task.assignee_id,
                    points=task.points,
                    reason=f'Completed task "{task.title}" on time',
                    task_id=task.id,
                    task_title=task.title
                )

        elif new_status == 'Overdue' and old_status != 'Overdue':
            penalty_applied = task.penalty
            GamificationService.apply_penalty(
                user_id=task.assignee_id,
                penalty=task.penalty,
                reason=f'Task "{task.title}" became overdue',
                task_id=task.id,
                task_title=task.title
            )

        db.session.commit()
        return task, points_earned, penalty_applied

    @staticmethod
    def accept_task_assignment(task_id: str, user_id: str):
        task = Task.query.get(task_id)
        if not task:
            raise ValueError("Task not found.")
        if task.assignee_id != user_id:
            raise PermissionError("You are not the assignee for this task.")

        task.assignment_status = 'accepted'
        
        # Update associated request
        req = Request.query.filter_by(task_id=task_id, to_user_id=user_id, status='pending').first()
        if req:
            req.status = 'accepted'

        db.session.commit()
        return task

    @staticmethod
    def decline_task_assignment(task_id: str, user_id: str):
        task = Task.query.get(task_id)
        if not task:
            raise ValueError("Task not found.")
        if task.assignee_id != user_id:
            raise PermissionError("You are not the assignee for this task.")

        task.assignment_status = 'declined'
        task.assignee_id = None

        # Update associated request
        req = Request.query.filter_by(task_id=task_id, to_user_id=user_id, status='pending').first()
        if req:
            req.status = 'declined'

        db.session.commit()
        return task
