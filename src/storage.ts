
import type { Task, UserPreferences } from "./types.js";
import { tasks } from "./tasks.js";

//Används för lagring av uppgifts-arrayen i localStorage
const STORAGE_KEY = "task-tracker-tasks";

//Används för lagring avsorterings val i localStorage
const PREFERENCES_STORAGE_KEY = "task-tracker-preferences";

/****************/
/*  Funktioner  */
/****************/

// Hantering av sparade uppgifter
export function saveTasks(): boolean {
    try {
        const tasksJson = JSON.stringify(tasks);
        localStorage.setItem(STORAGE_KEY, tasksJson);
        return true;
    } catch (error) {
        console.log("Could not save tasks:", error);
        return false;
    }
}


export function loadTasks(): Task[] {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);
        if (savedTasks === null) {
            return [];
        }
        const parsedTasks: unknown = JSON.parse(savedTasks);
        if (!Array.isArray(parsedTasks)) {
            throw new Error("Stored tasks must be an array");
        }
        return parsedTasks;        
    } catch (error) {
        console.log("Could not load tasks: ", error);
        return [];
    }
}

// Hantering av sparade sorteringskrav
export function savePreferences(): void {
    const searchInput = document.querySelector<HTMLInputElement>("#task-search");
    const statusFilter = document.querySelector<HTMLSelectElement>("#status-filter");
    const priorityFilter = document.querySelector<HTMLSelectElement>("#priority-filter");
    const sortOrder = document.querySelector<HTMLSelectElement>("#sort-order");

    let choise: UserPreferences;

    let search: string = "";
    let status: string = "all";
    let priority: string = "all";
    let sort: string = "default";
    
    if (searchInput && statusFilter && priorityFilter && sortOrder) {
        search = searchInput.value;
        status = statusFilter.value;
        priority = priorityFilter.value;
        sort = sortOrder.value;

    }
    choise = {search, status, priority, sort};
    try {
        const choiseJson = JSON.stringify(choise);
        localStorage.setItem(PREFERENCES_STORAGE_KEY, choiseJson);
    } catch (error) {
        console.log("Could not save sorting choises:", error);
    }
}

export function loadPreferences(): void {
    const searchInput = document.querySelector<HTMLInputElement>("#task-search");
    const statusFilter = document.querySelector<HTMLSelectElement>("#status-filter");
    const priorityFilter = document.querySelector<HTMLSelectElement>("#priority-filter");
    const sortOrder = document.querySelector<HTMLSelectElement>("#sort-order");


    try {
        const saveChoises = localStorage.getItem(PREFERENCES_STORAGE_KEY);
        if (saveChoises=== null) {
            return;
        }
        const parsedChoises: UserPreferences = JSON.parse(saveChoises);
        
        if (!parsedChoises) return;
        if (searchInput && statusFilter && priorityFilter && sortOrder) {
            searchInput.value = parsedChoises.search
            statusFilter.value = parsedChoises.status
            priorityFilter.value = parsedChoises.priority
            sortOrder.value = parsedChoises.sort;
        }

    } catch (error) {
        console.log("Could not load saved preferences: ", error);
        return;
    }// Your code here
}