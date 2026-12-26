import type { Task } from "./types.js";
import { showErrorLoadExemple } from "./events.js";

export async function fetchExampleTasks(): Promise<Task[] | null> {
    try {
        const response = await fetch("../data/example-data.json");
        if (!response.ok) {
            throw new Error (`HTTP error: ${response.status}`);
        }
        const data: Task[] = await response.json();
        return data;
    }
    catch (error) {
        showErrorLoadExemple("Could not load example tasks");
        return null;
    }
}