import type { Task, Priority, TaskStatus } from "./types.js";
//Validera input till ny (addTask) eller editerad uppgift (uppdateTask)

import { saveTasks, savePreferences } from "./storage.js";

//Array med uppgifter
export const tasks: Task[] = [];

export function validateTask(
    title: string,
    estimatedMinutes: number
): string | null {
    if (title.trim() === "") {
        return "Task title cannot be empty.";
    }

    if (!Number.isFinite(estimatedMinutes) ||
        estimatedMinutes <= 0 || !Number.isInteger(estimatedMinutes)) 
        {
            return "Estimated time must be a positive whole number."
        }

    return null;
}

//Lägga till en task i arrayen
export function addTask(title: string, priority: Priority, estimatedMinutes: number, description?: string):Task | undefined {
    const validationError = validateTask(title, estimatedMinutes);
    if (validationError !== null) {
        console.log(validationError);
        return undefined;
    }

    const task: Task = {
        id: crypto.randomUUID(),
        title: title.trim(),
        description: description?.trim() || undefined,
        priority,
        estimatedMinutes,
        spentMinutes: 0,
        status: "todo",
        createdAt: new Date().toISOString()
    }
    tasks.push(task);
    console.log(`Task added: ${task.title}`);
    saveTasks();
    return task
}

export function getTasks(): Task[] {
    return tasks;
}

//Söka efter task på id
export function getTaskById(id: string): Task | undefined {
    return tasks.find((task) => task.id === id);
}

//Uppdatera en task
export function updateTask(
    id: string,
    title: string,
    priority: Priority,
    estimatedMinutes: number,
    description?: string
): void
{
    const validationError = validateTask(title, estimatedMinutes);

    if (validationError !== null) {
        console.log(validationError);
        return;
    }

    const task = getTaskById(id);
    if(task) {
        task.title = title.trim();
        task.description = description?.trim() || undefined;
        task.priority = priority;
        task.estimatedMinutes = estimatedMinutes;
    }
    else {
        console.log("Task not found!")
        return
    }
    saveTasks();
}

//Uppdatera status på en task
export function updateTaskStatus(
    id: string,
    status: TaskStatus
): void {
    const task = getTaskById(id)
    if (!task) {
        console.log("Task not found!")
        return;
    }
    task.status = status;
    saveTasks();
    console.log(`Task status updated: ${task.title} (${status})`);
}

//Addera spenderad tid
export function addSpentTime(id: string, spentTime: number): void {
    const task = getTaskById(id);
    if(!task) {
        console.log("Task not found");
        return
    }
    if (!Number.isFinite(spentTime) || spentTime <= 0) {
        console.log("Spent time must be a positive number!");
        return
    }
    task.spentMinutes += spentTime;
    saveTasks();
    console.log(`Added ${spentTime} to ${task.title}`)
}

//Ta bort en task
export function removeTask(id: string): void {
    const index = tasks.findIndex((task) => task.id === id)
    if (index === -1) {
        console.log("Task not found!")
        return
    }
    const taskToRemove = tasks[index].title;
    tasks.splice(index, 1);
    saveTasks();
    console.log(`Task removed: ${taskToRemove}`);
}

//Filtrera ut alla completed tasks
export function getCompletedTasks(): Task[] {
    const completedTasks = getTasksByStatus("completed");
    return completedTasks;
}

//Söka efter en task (titeln används)
export function searchTasks(query: string): Task[] {
    const searchQuery = query.toLowerCase();
    savePreferences();
    return tasks.filter((task) => task.title.toLowerCase().includes(searchQuery));
}

//Filtrera ut uppgifter efter status
export function getTasksByStatus(status: TaskStatus): Task[] {
    savePreferences();
    return tasks.filter((task) => task.status === status)
}

//Sorterar tasks efter title
export function getSortedTasks(taskList: Task[] = tasks): Task[] {
    savePreferences()
    return taskList.toSorted((a, b) => a.title.localeCompare(b.title));
}

//Sorterar task efter priority
export function getTasksSortedByPriority(taskList: Task[] = tasks): Task[] {
    const priorityOrder: Priority[] = [
        "high",
        "medium",
        "low"
    ];

    savePreferences()
    return taskList.toSorted(
        (a, b) => priorityOrder.indexOf(a.priority) - priorityOrder.indexOf(b.priority)
    );
}

//Skaffa en snyggare label för prioriteten
export function getPriorityLabel(priority: Priority): string {
    switch (priority) {
        case "low": 
            return "Low";

        case "medium": 
            return "Medium";

        case "high": 
            return "High";
    }
}

//Skaffa en snyggare label för statusen
export function getStatusLabel(status: TaskStatus): string {
    switch (status) {
        case "todo": 
            return "To do";

        case "in-progress": 
            return "In progress";
        
        case "completed":
            return "Completed";
    }
}

//Räkna ut längden på arrayen/listan
export function getTaskCount(taskList: Task[] = tasks): number {
    return taskList.length;
}

export function initializeTasks(initialTasks: Task[]): void {
  tasks.length = 0;
  tasks.push(...initialTasks);
}