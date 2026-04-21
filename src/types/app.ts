export type TaskStatusValue = "ACTIVE" | "COMPLETED" | "ARCHIVED";

export interface AppUser {
  id: string;
  email: string | null;
  name: string | null;
  image: string | null;
}

export interface AppProject {
  id: string;
  name: string;
  slug: string;
  color: string;
  isArchived: boolean;
  isFavorite: boolean;
  sortOrder: number;
  openTaskCount: number;
}

export interface AppSection {
  id: string;
  projectId: string;
  name: string;
  sortOrder: number;
  collapsed: boolean;
}

export interface AppLabel {
  id: string;
  name: string;
  slug: string;
  color: string;
  taskCount: number;
}

export interface AppReminder {
  id: string;
  taskId: string;
  remindAt: string;
  channel: "IN_APP" | "EMAIL";
  acknowledgedAt: string | null;
}

export interface AppComment {
  id: string;
  taskId: string;
  body: string;
  createdAt: string;
  updatedAt: string;
  author: AppUser;
}

export interface AppTask {
  id: string;
  workspaceId: string;
  projectId: string | null;
  sectionId: string | null;
  parentTaskId: string | null;
  title: string;
  description: string;
  priority: number;
  status: TaskStatusValue;
  sortOrder: number;
  dueDate: string | null;
  deadlineDate: string | null;
  completedAt: string | null;
  locationText: string | null;
  createdAt: string;
  updatedAt: string;
  project: Pick<AppProject, "id" | "name" | "slug" | "color"> | null;
  section: Pick<AppSection, "id" | "name" | "projectId"> | null;
  labels: AppLabel[];
  recurrence: {
    id: string;
    cadence: string;
    intervalValue: number;
    nextDueDate: string | null;
  } | null;
  reminders: AppReminder[];
  commentCount: number;
  subtaskCount: number;
}

export interface ShellCounts {
  inbox: number;
  today: number;
  upcoming: number;
  overdue: number;
  completed: number;
}

export interface BootstrapPayload {
  currentUser: AppUser;
  workspace: {
    id: string;
    name: string;
  };
  counts: ShellCounts;
  sidebarCollapsed: boolean;
  projects: AppProject[];
  labels: AppLabel[];
}

export interface ViewPayload {
  viewKey: string;
  title: string;
  subtitle: string;
  tasks: AppTask[];
  sections?: Array<{
    section: AppSection;
    tasks: AppTask[];
  }>;
  metrics?: Array<{
    label: string;
    value: string;
  }>;
}

export interface TaskDetailPayload {
  task: AppTask;
  subtasks: AppTask[];
  comments: AppComment[];
  reminders: AppReminder[];
  labels: AppLabel[];
  projects: AppProject[];
  sections: AppSection[];
}

export interface SyncResponse {
  ok: true;
  commandType: string;
  clientRequestId: string;
  changedEntities: {
    tasks?: AppTask[];
    projects?: AppProject[];
    sections?: AppSection[];
    labels?: AppLabel[];
    comments?: AppComment[];
    reminders?: AppReminder[];
  };
  deletedIds: {
    tasks?: string[];
    projects?: string[];
    sections?: string[];
    labels?: string[];
    reminders?: string[];
  };
  updatedCounters: ShellCounts;
  invalidatedViewKeys: string[];
  authoritativeOrderingData?: {
    scope: string;
    ids: string[];
  };
}
