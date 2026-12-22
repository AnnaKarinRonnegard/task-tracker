export type Priority = "low" | "medium" | "high";

export type TaskStatus = "todo" | "in-progress" | "completed";

export interface Task {
    id: string;
    title: string;
    description?: string;
    priority: Priority;
    status: TaskStatus;
    estimatedMinutes: number;
    spentMinutes: number;
    createdAt: string;
};


export interface UserPreferences {
    search: string;
    status: string;
    priority: string;
    sort: string;
}