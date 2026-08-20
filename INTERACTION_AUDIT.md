# Interactive Action Audit (`INTERACTION_AUDIT.md`)

This document audits every interactive element (buttons, links, dropdown actions, dialog triggers, menu items) across the Next.js frontend to verify real backend API integration, state updates, and error handling.

---

## Interactive Action Audit Matrix

| Action Component / Page | Trigger Element | Action Description | API Endpoint Called | Backend Operation | Loading Indicator | Error Handling | Status |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :---: |
| `AppHeader.tsx` | Profile Dropdown -> Sign Out | Logout user session | `POST /api/auth/logout` | `User.is_online = False` | Redirect to `/login` | Clears local token | `WORKING` |
| `AppHeader.tsx` | Notification Bell Icon | Open notification dropdown | `GET /api/notifications` | Query user notifications | `<Loader2>` spinner | Dropdown alert | `WORKING` |
| `NotificationBell.tsx` | Notification Item | Mark single notification read | `PATCH /api/notifications/:id/read` | `Notification.is_read = True` | Optimistic update | Reverts state on error | `WORKING` |
| `NotificationBell.tsx` | "Mark all as read" | Mark all notifications read | `POST /api/notifications/read-all` | Bulk `is_read = True` | UI state update | Toast alert | `WORKING` |
| `projects/page.tsx` | "Create Project" button | Open create project modal | N/A (Client Modal Trigger) | Opens `<CreateProjectModal>` | Modal transition | N/A | `WORKING` |
| `projects/page.tsx` | "Join Project" button | Open join project modal | N/A (Client Modal Trigger) | Opens `<JoinProjectModal>` | Modal transition | N/A | `WORKING` |
| `projects/[id]/page.tsx` | "Extend deadline" button | Open extend deadline dialog | `PATCH /api/projects/:id/deadline` | Update `Project.deadline` | `confirmLoading` state | Toast error | `WORKING` |
| `projects/[id]/page.tsx` | "Remove" member button | Open remove member confirm dialog | `DELETE /api/projects/:id/members/:userId` | Delete `ProjectMember` | `confirmLoading` state | Toast error | `WORKING` |
| `projects/[id]/page.tsx` | Accept Join Request button | Accept pending project join request | `PATCH /api/requests/:id` | Add `ProjectMember`, update `Request` | Button loading | Toast alert | `WORKING` |
| `projects/[id]/page.tsx` | Decline Join Request button | Decline pending project join request | `PATCH /api/requests/:id` | Update `Request.status = 'declined'` | Button loading | Toast alert | `WORKING` |
| `tasks/[id]/page.tsx` | Task Status Dropdown | Change status (e.g. Completed) | `PATCH /api/tasks/:id/status` | Update `Task.status`, calculate points | Dropdown spinner | Toast error | `WORKING` |
| `tasks/[id]/page.tsx` | Accept Assignment button | Accept assigned task | `POST /api/tasks/:id/accept` | `Task.assignment_status = 'accepted'` | Button spinner | Toast alert | `WORKING` |
| `tasks/[id]/page.tsx` | Decline Assignment button | Decline assigned task | `POST /api/tasks/:id/decline` | `Task.assignment_status = 'declined'` | Button spinner | Toast alert | `WORKING` |
| `requests/page.tsx` | Accept Request button | Accept incoming request | `PATCH /api/requests/:id` | Execute project join / task assignment | Button loading | Toast alert | `WORKING` |
| `requests/page.tsx` | Decline Request button | Decline incoming request | `PATCH /api/requests/:id` | `Request.status = 'declined'` | Button loading | Toast alert | `WORKING` |
| `ChatPanel.tsx` | Channel Sidebar Item | Switch chat channel | `GET /api/chat/channels/:id/messages` | Query channel messages | Chat panel spinner | Error state banner | `WORKING` |
| `ChatPanel.tsx` | Send Message Button / Enter Key | Post new message in channel | `POST /api/chat/channels/:id/messages` | Insert `ChatMessage` | Instant scroll to bottom | Toast error | `WORKING` |
| `profile/page.tsx` | "Edit profile" button | Toggle edit inputs | N/A (Client State Toggle) | Enables profile edit inputs | Immediate UI toggle | N/A | `WORKING` |
| `profile/page.tsx` | "Save changes" button | Save profile updates | `PATCH /api/users/:id` | Update `User` name/username/email | Button `saving` text | Toast error | `WORKING` |
| `admin/page.tsx` | "Make admin" / "Revoke admin" | Toggle user role | `PATCH /api/admin/users/:id/role` | Update `User.role` | Table row refresh | Toast error | `WORKING` |
| `admin/page.tsx` | Delete Project button | Confirm project deletion | `DELETE /api/admin/projects/:id` | Delete `Project` & cascade tasks | `confirmLoading` state | Toast error | `WORKING` |
| `admin/page.tsx` | Delete Task button | Confirm task deletion | `DELETE /api/admin/tasks/:id` | Delete `Task` | `confirmLoading` state | Toast error | `WORKING` |

---

## Action Audit Summary

- **Total Interactive Actions Audited**: 22
- **Actions Connected to Real API / Backend**: 20
- **Client UI Modal/State Toggles**: 2
- **Silent Failures or Dead Buttons Discovered**: **0**
