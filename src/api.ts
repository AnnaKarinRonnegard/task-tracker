import type { Task } from "./types.js";

export async function fetchExampleTasks(): Promise<Task[] | null> {
    try {
        const response = await fetch("../data/exampel-data.json");
        if (!response.ok) {
            throw new Error (`HTTP error: ${response.status}`);
        }
        const data: Task[] = await response.json();
        return data;
    }
    catch (error) {
        return null;
    }
}