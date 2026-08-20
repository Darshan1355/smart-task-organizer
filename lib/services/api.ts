import { apiClient } from '@/lib/api-client'
import type {
  User,
  Project,
  Task,
  Request,
  Notification,
  Message,
  PointHistory,
  TaskStatus,
} from '@/lib/mock-data'

export const api = {
  auth: {
    register: (data: { name: string; username: string; password: string; email?: string }) =>
      apiClient.post<{ success: boolean; message: string; data: { user: User; token: string } }>(
        '/auth/register',
        data
      ),
    login: (data: { username: string; password: string }) =>
      apiClient.post<{ success: boolean; message: string; data: { user: User; token: string } }>(
        '/auth/login',
        data
      ),
    logout: () => apiClient.post<{ success: boolean; message: string }>('/auth/logout'),
    getMe: () => apiClient.get<{ success: boolean; data: { user: User } }>('/auth/me'),
    forgotPassword: (identifier: string) =>
      apiClient.post<{ success: boolean; message: string }>('/auth/forgot-password', {
        identifier,
      }),
    resetPassword: (data: { token: string; newPassword: string }) =>
      apiClient.post<{ success: boolean; message: string }>('/auth/reset-password', data),
  },

  dashboard: {
    getSummary: () =>
      apiClient.get<{
        success: boolean
        data: {
          user: User
          projects: Project[]
          tasks: Task[]
          upcomingDeadlines: Task[]
          recentNotifications: Notification[]
          pointHistory: PointHistory[]
        }
      }>('/dashboard/summary'),
  },

  projects: {
    getProjects: (search = '', tab = 'all') =>
      apiClient.get<{ success: boolean; data: Project[] }>(
        `/projects?search=${encodeURIComponent(search)}&tab=${tab}`
      ),
    createProject: (data: { title: string; description?: string; deadline: string }) =>
      apiClient.post<{ success: boolean; message: string; data: Project }>('/projects', data),
    getProject: (id: string) =>
      apiClient.get<{
        success: boolean
        data: {
          project: Project
          tasks: Task[]
          pendingRequests: Request[]
        }
      }>(`/projects/${id}`),
    extendDeadline: (id: string, newDeadline: string) =>
      apiClient.patch<{ success: boolean; message: string; data: Project }>(
        `/projects/${id}/deadline`,
        { newDeadline }
      ),
    removeMember: (projectId: string, userId: string) =>
      apiClient.delete<{ success: boolean; message: string }>(
        `/projects/${projectId}/members/${userId}`
      ),
    requestJoin: (id: string, message?: string) =>
      apiClient.post<{ success: boolean; message: string; data: Request }>(
        `/projects/${id}/join-request`,
        { message }
      ),
  },

  tasks: {
    getTasks: (status = '', search = '') =>
      apiClient.get<{ success: boolean; data: Task[] }>(
        `/tasks?status=${encodeURIComponent(status)}&search=${encodeURIComponent(search)}`
      ),
    createTask: (
      projectId: string,
      data: {
        title: string
        description?: string
        deadline: string
        assigneeId?: string
        points?: number
        penalty?: number
      }
    ) =>
      apiClient.post<{ success: boolean; message: string; data: Task }>(
        `/projects/${projectId}/tasks`,
        data
      ),
    getTask: (id: string) =>
      apiClient.get<{ success: boolean; data: Task }>(`/tasks/${id}`),
    updateStatus: (id: string, status: TaskStatus) =>
      apiClient.patch<{
        success: boolean
        message: string
        pointsEarned?: number
        penaltyApplied?: number
        data: Task
      }>(`/tasks/${id}/status`, { status }),
    acceptTask: (id: string) =>
      apiClient.post<{ success: boolean; message: string; data: Task }>(`/tasks/${id}/accept`),
    declineTask: (id: string) =>
      apiClient.post<{ success: boolean; message: string; data: Task }>(`/tasks/${id}/decline`),
  },

  requests: {
    getRequests: (tab = 'incoming') =>
      apiClient.get<{ success: boolean; data: Request[] }>(`/requests?tab=${tab}`),
    respondToRequest: (id: string, action: 'accept' | 'decline') =>
      apiClient.patch<{ success: boolean; message: string; data: Request }>(`/requests/${id}`, {
        action,
      }),
  },

  notifications: {
    getNotifications: (limit = 50) =>
      apiClient.get<{ success: boolean; data: Notification[]; unreadCount: number }>(
        `/notifications?limit=${limit}`
      ),
    markAsRead: (id: string) =>
      apiClient.patch<{ success: boolean; message: string }>(`/notifications/${id}/read`),
    markAllAsRead: () =>
      apiClient.post<{ success: boolean; message: string }>('/notifications/read-all'),
  },

  chat: {
    getChannels: () =>
      apiClient.get<{
        success: boolean
        data: Array<{
          id: string
          label: string
          type: 'group' | 'dm'
          projectId?: string
          otherUserId?: string
          lastMessage?: string
          unread?: number
        }>
      }>('/chat/channels'),
    getMessages: (channelId: string, limit = 50) =>
      apiClient.get<{ success: boolean; data: Message[] }>(
        `/chat/channels/${channelId}/messages?limit=${limit}`
      ),
    sendMessage: (channelId: string, body: string) =>
      apiClient.post<{ success: boolean; data: Message }>(`/chat/channels/${channelId}/messages`, {
        body,
      }),
  },

  users: {
    getProfile: (id: string) =>
      apiClient.get<{
        success: boolean
        data: { user: User; pointHistory: PointHistory[] }
      }>(`/users/${id}`),
    updateProfile: (id: string, data: { name?: string; username?: string; email?: string }) =>
      apiClient.patch<{ success: boolean; message: string; data: User }>(`/users/${id}`, data),
    getLeaderboard: () =>
      apiClient.get<{ success: boolean; data: User[] }>('/users/leaderboard'),
  },

  admin: {
    getStats: () =>
      apiClient.get<{
        success: boolean
        data: {
          totalUsers: number
          totalProjects: number
          totalTasks: number
          activeProjects: number
          overdueTasks: number
          userGrowth: Array<{ month: string; users: number }>
          taskCompletion: Array<{ month: string; completed: number; total: number }>
        }
      }>('/admin/stats'),
    updateUserRole: (id: string, role: 'admin' | 'member') =>
      apiClient.patch<{ success: boolean; message: string; data: User }>(
        `/admin/users/${id}/role`,
        { role }
      ),
    deleteProject: (id: string) =>
      apiClient.delete<{ success: boolean; message: string }>(`/admin/projects/${id}`),
    deleteTask: (id: string) =>
      apiClient.delete<{ success: boolean; message: string }>(`/admin/tasks/${id}`),
  },
}
