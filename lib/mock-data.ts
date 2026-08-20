// ─── Types ───────────────────────────────────────────────────────────────────

export type UserRole = 'admin' | 'member'
export type ProjectStatus = 'Not Started' | 'In Progress' | 'Completed' | 'Overdue'
export type TaskStatus = 'To Do' | 'In Progress' | 'Submitted' | 'Completed' | 'Overdue'
export type RequestStatus = 'pending' | 'accepted' | 'declined'
export type RequestType = 'project_join' | 'task_assignment'

export interface User {
  id: string
  name: string
  username: string
  email: string
  role: UserRole
  avatarUrl?: string
  totalPoints: number
  totalPenalty: number
  projectCount: number
  joinedAt: string
  isOnline: boolean
}

export interface Project {
  id: string
  title: string
  description: string
  status: ProjectStatus
  deadline: string
  createdAt: string
  leaderId: string
  members: ProjectMember[]
  taskCount: number
  completedTasks: number
}

export interface ProjectMember {
  userId: string
  role: 'leader' | 'member'
  joinedAt: string
}

export interface Task {
  id: string
  projectId: string
  title: string
  description: string
  status: TaskStatus
  deadline: string
  assigneeId: string
  createdBy: string
  points: number
  penalty: number
  assignmentStatus: 'pending' | 'accepted' | 'declined'
  createdAt: string
}

export interface Request {
  id: string
  type: RequestType
  status: RequestStatus
  fromUserId: string
  toUserId: string
  projectId?: string
  taskId?: string
  createdAt: string
  message?: string
}

export interface Notification {
  id: string
  userId: string
  title: string
  body: string
  type: 'task' | 'project' | 'request' | 'deadline' | 'admin' | 'points'
  isRead: boolean
  createdAt: string
  linkTo?: string
}

export interface Message {
  id: string
  channelId: string
  senderId: string
  body: string
  sentAt: string
  status: 'sent' | 'pending' | 'failed'
}

export interface PointHistory {
  date: string
  points: number
  penalty: number
}

// ─── Current user (mock session) ─────────────────────────────────────────────

export const CURRENT_USER_ID = 'u1'

// ─── Users ────────────────────────────────────────────────────────────────────

export const USERS: User[] = [
  {
    id: 'u1',
    name: 'Alex Rivera',
    username: 'alexr',
    email: 'alex@example.com',
    role: 'admin',
    totalPoints: 340,
    totalPenalty: 20,
    projectCount: 3,
    joinedAt: '2024-09-10',
    isOnline: true,
  },
  {
    id: 'u2',
    name: 'Jordan Kim',
    username: 'jordank',
    email: 'jordan@example.com',
    role: 'member',
    totalPoints: 520,
    totalPenalty: 10,
    projectCount: 4,
    joinedAt: '2024-08-01',
    isOnline: true,
  },
  {
    id: 'u3',
    name: 'Sam Chen',
    username: 'samchen',
    email: 'sam@example.com',
    role: 'member',
    totalPoints: 180,
    totalPenalty: 45,
    projectCount: 2,
    joinedAt: '2024-10-15',
    isOnline: false,
  },
  {
    id: 'u4',
    name: 'Morgan Lee',
    username: 'morganl',
    email: 'morgan@example.com',
    role: 'member',
    totalPoints: 410,
    totalPenalty: 5,
    projectCount: 3,
    joinedAt: '2024-07-22',
    isOnline: false,
  },
  {
    id: 'u5',
    name: 'Taylor Patel',
    username: 'taylorp',
    email: 'taylor@example.com',
    role: 'member',
    totalPoints: 260,
    totalPenalty: 30,
    projectCount: 2,
    joinedAt: '2024-11-03',
    isOnline: true,
  },
  {
    id: 'u-admin',
    name: 'Admin User',
    username: 'admin',
    email: 'admin@example.com',
    role: 'admin',
    totalPoints: 0,
    totalPenalty: 0,
    projectCount: 0,
    joinedAt: '2024-01-01',
    isOnline: true,
  },
]

// ─── Projects ─────────────────────────────────────────────────────────────────

export const PROJECTS: Project[] = [
  {
    id: 'p1',
    title: 'Website Redesign',
    description: 'Complete overhaul of the company website including new brand identity, responsive layouts, and performance improvements.',
    status: 'In Progress',
    deadline: '2026-09-15',
    createdAt: '2026-04-01',
    leaderId: 'u1',
    members: [
      { userId: 'u1', role: 'leader', joinedAt: '2026-04-01' },
      { userId: 'u2', role: 'member', joinedAt: '2026-04-02' },
      { userId: 'u3', role: 'member', joinedAt: '2026-04-03' },
    ],
    taskCount: 8,
    completedTasks: 3,
  },
  {
    id: 'p2',
    title: 'Mobile App MVP',
    description: 'Build the minimum viable product for the iOS and Android companion app with core feature parity.',
    status: 'In Progress',
    deadline: '2026-10-31',
    createdAt: '2026-05-10',
    leaderId: 'u2',
    members: [
      { userId: 'u2', role: 'leader', joinedAt: '2026-05-10' },
      { userId: 'u1', role: 'member', joinedAt: '2026-05-12' },
      { userId: 'u4', role: 'member', joinedAt: '2026-05-13' },
      { userId: 'u5', role: 'member', joinedAt: '2026-05-14' },
    ],
    taskCount: 12,
    completedTasks: 5,
  },
  {
    id: 'p3',
    title: 'Q3 Marketing Campaign',
    description: 'End-to-end campaign including social media, email sequences, and landing page creation for Q3 product launch.',
    status: 'Completed',
    deadline: '2026-06-30',
    createdAt: '2026-03-15',
    leaderId: 'u4',
    members: [
      { userId: 'u4', role: 'leader', joinedAt: '2026-03-15' },
      { userId: 'u1', role: 'member', joinedAt: '2026-03-16' },
      { userId: 'u3', role: 'member', joinedAt: '2026-03-17' },
    ],
    taskCount: 10,
    completedTasks: 10,
  },
  {
    id: 'p4',
    title: 'API Integration Hub',
    description: 'Centralized service for third-party API integrations including Stripe, Slack, and Google Workspace.',
    status: 'Not Started',
    deadline: '2026-12-01',
    createdAt: '2026-07-01',
    leaderId: 'u3',
    members: [
      { userId: 'u3', role: 'leader', joinedAt: '2026-07-01' },
      { userId: 'u2', role: 'member', joinedAt: '2026-07-02' },
    ],
    taskCount: 6,
    completedTasks: 0,
  },
  {
    id: 'p5',
    title: 'Data Analytics Dashboard',
    description: 'Internal BI dashboard for tracking KPIs, user growth, and revenue metrics across all product lines.',
    status: 'Overdue',
    deadline: '2026-05-31',
    createdAt: '2026-02-01',
    leaderId: 'u5',
    members: [
      { userId: 'u5', role: 'leader', joinedAt: '2026-02-01' },
      { userId: 'u1', role: 'member', joinedAt: '2026-02-03' },
    ],
    taskCount: 7,
    completedTasks: 2,
  },
]

// ─── Tasks ────────────────────────────────────────────────────────────────────

export const TASKS: Task[] = [
  { id: 't1', projectId: 'p1', title: 'Design new homepage hero', description: 'Create Figma mockups for the hero section with new brand colors and copy.', status: 'Completed', deadline: '2026-07-10', assigneeId: 'u2', createdBy: 'u1', points: 30, penalty: 10, assignmentStatus: 'accepted', createdAt: '2026-04-05' },
  { id: 't2', projectId: 'p1', title: 'Implement responsive navbar', description: 'Build the top navigation bar, collapsing on mobile with a hamburger menu.', status: 'In Progress', deadline: '2026-08-01', assigneeId: 'u3', createdBy: 'u1', points: 25, penalty: 8, assignmentStatus: 'accepted', createdAt: '2026-04-10' },
  { id: 't3', projectId: 'p1', title: 'Content migration', description: 'Migrate all existing blog posts to the new CMS with correct tagging.', status: 'To Do', deadline: '2026-08-20', assigneeId: 'u1', createdBy: 'u1', points: 20, penalty: 5, assignmentStatus: 'accepted', createdAt: '2026-04-12' },
  { id: 't4', projectId: 'p1', title: 'Performance audit', description: 'Run Lighthouse audit and implement recommendations to score ≥90 on all metrics.', status: 'To Do', deadline: '2026-09-01', assigneeId: 'u2', createdBy: 'u1', points: 35, penalty: 15, assignmentStatus: 'pending', createdAt: '2026-05-01' },
  { id: 't5', projectId: 'p2', title: 'Auth flow screens', description: 'Design and implement login, signup, and password reset screens.', status: 'Completed', deadline: '2026-06-15', assigneeId: 'u1', createdBy: 'u2', points: 40, penalty: 12, assignmentStatus: 'accepted', createdAt: '2026-05-15' },
  { id: 't6', projectId: 'p2', title: 'Push notifications', description: 'Integrate Firebase Cloud Messaging for iOS and Android push notifications.', status: 'In Progress', deadline: '2026-08-25', assigneeId: 'u4', createdBy: 'u2', points: 50, penalty: 20, assignmentStatus: 'accepted', createdAt: '2026-06-01' },
  { id: 't7', projectId: 'p2', title: 'Offline mode', description: 'Implement local caching so core features work without an internet connection.', status: 'To Do', deadline: '2026-10-01', assigneeId: 'u5', createdBy: 'u2', points: 60, penalty: 25, assignmentStatus: 'accepted', createdAt: '2026-06-10' },
  { id: 't8', projectId: 'p3', title: 'Write email sequence', description: 'Draft 5-email drip campaign targeting new sign-ups.', status: 'Completed', deadline: '2026-05-20', assigneeId: 'u1', createdBy: 'u4', points: 20, penalty: 5, assignmentStatus: 'accepted', createdAt: '2026-03-20' },
  { id: 't9', projectId: 'p5', title: 'KPI chart components', description: 'Build reusable chart components for revenue, DAU, and churn metrics.', status: 'Overdue', deadline: '2026-05-15', assigneeId: 'u1', createdBy: 'u5', points: 45, penalty: 20, assignmentStatus: 'accepted', createdAt: '2026-02-10' },
  { id: 't10', projectId: 'p5', title: 'Database query optimization', description: 'Profile slow queries and add indexes to reduce dashboard load times.', status: 'In Progress', deadline: '2026-08-10', assigneeId: 'u5', createdBy: 'u5', points: 35, penalty: 10, assignmentStatus: 'accepted', createdAt: '2026-03-01' },
  { id: 't11', projectId: 'p1', title: 'SEO metadata setup', description: 'Add og tags, structured data, and sitemap for all key pages.', status: 'Submitted', deadline: '2026-07-25', assigneeId: 'u3', createdBy: 'u1', points: 25, penalty: 8, assignmentStatus: 'accepted', createdAt: '2026-04-20' },
  { id: 't12', projectId: 'p2', title: 'App store screenshots', description: 'Produce promotional screenshots for both App Store and Google Play listings.', status: 'To Do', deadline: '2026-09-20', assigneeId: 'u1', createdBy: 'u2', points: 15, penalty: 5, assignmentStatus: 'pending', createdAt: '2026-07-01' },
]

// ─── Requests ─────────────────────────────────────────────────────────────────

export const REQUESTS: Request[] = [
  { id: 'r1', type: 'project_join', status: 'pending', fromUserId: 'u3', toUserId: 'u1', projectId: 'p1', createdAt: '2026-07-20', message: 'I have relevant design experience and would love to contribute.' },
  { id: 'r2', type: 'task_assignment', status: 'pending', fromUserId: 'u1', toUserId: 'u2', taskId: 't4', projectId: 'p1', createdAt: '2026-07-22' },
  { id: 'r3', type: 'project_join', status: 'accepted', fromUserId: 'u1', toUserId: 'u2', projectId: 'p2', createdAt: '2026-05-11' },
  { id: 'r4', type: 'task_assignment', status: 'pending', fromUserId: 'u2', toUserId: 'u1', taskId: 't12', projectId: 'p2', createdAt: '2026-07-24' },
  { id: 'r5', type: 'project_join', status: 'pending', fromUserId: 'u5', toUserId: 'u1', projectId: 'p1', createdAt: '2026-07-25', message: 'Interested in contributing to the redesign.' },
]

// ─── Notifications ────────────────────────────────────────────────────────────

export const NOTIFICATIONS: Notification[] = [
  { id: 'n1', userId: 'u1', title: 'Task assigned to you', body: 'You have been assigned "App store screenshots" in Mobile App MVP.', type: 'task', isRead: false, createdAt: '2026-07-24T10:30:00Z', linkTo: '/tasks/t12' },
  { id: 'n2', userId: 'u1', title: 'Deadline approaching', body: '"Implement responsive navbar" is due in 4 days.', type: 'deadline', isRead: false, createdAt: '2026-07-23T09:00:00Z', linkTo: '/tasks/t2' },
  { id: 'n3', userId: 'u1', title: 'Join request received', body: 'Sam Chen wants to join Website Redesign.', type: 'request', isRead: false, createdAt: '2026-07-20T14:15:00Z', linkTo: '/projects/p1' },
  { id: 'n4', userId: 'u1', title: 'Task completed', body: 'Jordan Kim completed "Design new homepage hero".', type: 'task', isRead: true, createdAt: '2026-07-18T16:00:00Z', linkTo: '/tasks/t1' },
  { id: 'n5', userId: 'u1', title: 'Points earned', body: 'You earned 40 points for completing "Auth flow screens" on time!', type: 'points', isRead: true, createdAt: '2026-06-14T11:00:00Z', linkTo: '/profile/u1' },
  { id: 'n6', userId: 'u1', title: 'Project deadline extended', body: 'The deadline for "Mobile App MVP" has been extended to Oct 31.', type: 'project', isRead: true, createdAt: '2026-06-10T08:30:00Z', linkTo: '/projects/p2' },
  { id: 'n7', userId: 'u1', title: 'Task overdue', body: '"KPI chart components" is overdue. A penalty of 20 points has been applied.', type: 'task', isRead: true, createdAt: '2026-05-16T00:00:00Z', linkTo: '/tasks/t9' },
]

// ─── Messages ─────────────────────────────────────────────────────────────────

export const MESSAGES: Message[] = [
  { id: 'm1', channelId: 'p1-group', senderId: 'u1', body: 'Hey team! Just pushed the new homepage hero designs to Figma. Let me know your thoughts.', sentAt: '2026-07-22T09:00:00Z', status: 'sent' },
  { id: 'm2', channelId: 'p1-group', senderId: 'u2', body: 'Looks great! I especially like the color contrast on the CTA button.', sentAt: '2026-07-22T09:15:00Z', status: 'sent' },
  { id: 'm3', channelId: 'p1-group', senderId: 'u3', body: 'Agreed! One small note — the mobile version might need a bit more padding on the left side.', sentAt: '2026-07-22T09:32:00Z', status: 'sent' },
  { id: 'm4', channelId: 'p1-group', senderId: 'u1', body: "Good catch Sam, I'll fix that in the next revision.", sentAt: '2026-07-22T09:45:00Z', status: 'sent' },
  { id: 'm5', channelId: 'p1-group', senderId: 'u2', body: 'Also, are we still on track for the navbar implementation by Aug 1?', sentAt: '2026-07-23T10:00:00Z', status: 'sent' },
  { id: 'm6', channelId: 'p1-u2', senderId: 'u2', body: 'Hey Alex, do you have a minute to review the performance audit scope?', sentAt: '2026-07-23T11:00:00Z', status: 'sent' },
  { id: 'm7', channelId: 'p1-u2', senderId: 'u1', body: 'Sure! Sending you the doc now.', sentAt: '2026-07-23T11:05:00Z', status: 'sent' },
  { id: 'm8', channelId: 'p2-group', senderId: 'u2', body: 'Auth screens are looking polished! Great work Alex.', sentAt: '2026-07-20T14:00:00Z', status: 'sent' },
  { id: 'm9', channelId: 'p2-group', senderId: 'u4', body: 'FCM integration is almost done, just working through some edge cases.', sentAt: '2026-07-21T09:00:00Z', status: 'sent' },
]

// ─── Point history ────────────────────────────────────────────────────────────

export const POINT_HISTORY: PointHistory[] = [
  { date: 'Feb', points: 0, penalty: 0 },
  { date: 'Mar', points: 20, penalty: 0 },
  { date: 'Apr', points: 40, penalty: 0 },
  { date: 'May', points: 80, penalty: 20 },
  { date: 'Jun', points: 140, penalty: 20 },
  { date: 'Jul', points: 340, penalty: 20 },
]

// ─── Admin stats ──────────────────────────────────────────────────────────────

export const ADMIN_STATS = {
  totalUsers: 5,
  totalProjects: 5,
  totalTasks: 12,
  activeProjects: 3,
  overdueTasks: 2,
  userGrowth: [
    { month: 'Feb', users: 1 },
    { month: 'Mar', users: 2 },
    { month: 'Apr', users: 3 },
    { month: 'May', users: 4 },
    { month: 'Jun', users: 5 },
    { month: 'Jul', users: 5 },
  ],
  taskCompletion: [
    { month: 'Apr', completed: 1, total: 3 },
    { month: 'May', completed: 3, total: 6 },
    { month: 'Jun', completed: 6, total: 9 },
    { month: 'Jul', completed: 8, total: 12 },
  ],
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function getUser(id: string) {
  return USERS.find((u) => u.id === id)
}

export function getProject(id: string) {
  return PROJECTS.find((p) => p.id === id)
}

export function getTask(id: string) {
  return TASKS.find((t) => t.id === id)
}

export function getUserProjects(userId: string) {
  return PROJECTS.filter((p) => p.members.some((m) => m.userId === userId))
}

export function getProjectTasks(projectId: string) {
  return TASKS.filter((t) => t.projectId === projectId)
}

export function getUserTasks(userId: string) {
  return TASKS.filter((t) => t.assigneeId === userId)
}

export function isProjectLeader(userId: string, projectId: string) {
  const project = getProject(projectId)
  return project?.leaderId === userId
}

export function getProjectMembers(projectId: string) {
  const project = getProject(projectId)
  if (!project) return []
  return project.members.map((m) => ({ ...m, user: getUser(m.userId)! })).filter((m) => m.user)
}

export function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function getAvatarColor(id: string) {
  const colors = [
    'bg-indigo-100 text-indigo-700',
    'bg-emerald-100 text-emerald-700',
    'bg-amber-100 text-amber-700',
    'bg-rose-100 text-rose-700',
    'bg-sky-100 text-sky-700',
    'bg-purple-100 text-purple-700',
  ]
  const idx = id.charCodeAt(id.length - 1) % colors.length
  return colors[idx]
}
