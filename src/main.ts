/*************/
/*   Types   */
/*************/

type Priority = "low" | "medium" | "high";

type TaskStatus = "todo" | "in-progress" | "completed";

interface Task {
    id: string;
    title: string;
    description?: string;
    priority: Priority;
    status: TaskStatus;
    estimatedMinutes: number;
    spentMinutes: number;
    createdAt: string;
};

/*************/
/*    Data   */
/*************/

const tasks: Task[] = [];

/****************/
/*  Funktioner  */
/****************/

//Validera input till ny eller uppdaterad task
function validateTask(title: string, estimatedMinutes: number): boolean {
    if (title.trim() === "") {
        console.log("Task title cannot be empty!");
        return false;
    }

    if (!Number.isFinite(estimatedMinutes) || estimatedMinutes <= 0) {
        console.log("Estimated time must be a positive number!");
        return false;
    }

    return true;
}

//Lägga till en task i arrayen
function addTask(title: string, priority: Priority, estimatedMinutes: number, description?: string):Task | undefined {

    if(!validateTask(title, estimatedMinutes)) {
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
    return task
}

//Hämta tasks
function getTasks(): Task[] {
    return tasks
}

//Söka efter task på id
function getTaskById(id: string): Task | undefined {
    return tasks.find((task) => task.id === id);
}

//Uppdatera en task
function updateTask(
    id: string,
    title: string,
    priority: Priority,
    estimatedMinutes: number,
    description?: string
): void
{
    if(!validateTask(title, estimatedMinutes)) {
        return undefined;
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
}

//Uppdatera status på en task
function updateTaskStatus(
    id: string,
    status: TaskStatus
): void {
    const task = getTaskById(id)
    if (!task) {
        console.log("Task not found!")
        return;
    }
    task.status = status;
    console.log(`Task status updated: ${task.title} (${status})`);
}

//Addera spenderad tid
function addSpentTime(id: string, spentTime: number): void {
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
    console.log(`Added ${spentTime} to ${task.title}`)
}

//Ta bort en task
function removeTask(id: string): void {
    const index = tasks.findIndex((task) => task.id === id)
    if (index === -1) {
        console.log("Task not found!")
        return
    }
    const taskToRemove = tasks[index].title;
    tasks.splice(index, 1);
    console.log(`Task removed: ${taskToRemove}`);
}

//Söka efter en task (titeln används)
function searchTasks(query: string): Task[] {
    const searchQuery = query.toLowerCase();
    return tasks.filter((task) => task.title.toLowerCase().includes(searchQuery));
}

//Filtrera ut uppgifter efter status
function getTasksByStatus(status: TaskStatus): Task[] {
    return tasks.filter((task) => task.status === status)
}

//Filtrera ut alla completed tasks
function getCompletedTasks(): Task[] {
    const completedTasks = getTasksByStatus("completed");
    return completedTasks;
}

//Filtrera ut de tasks som inte är completed
function getPendingTasks(): Task[] {
    const pendingTasks = tasks.filter((task) => task.status !== "completed");
    return pendingTasks;
}

//Skaffa en sorterad array of tasks (titelnamn i alfabetisk ordning)
function getSortedTasks(): Task[] {
    const sortedTasks = tasks.toSorted(
        (a, b) => a.title.localeCompare(b.title)
    );
    return sortedTasks
}

//Skaffa en snyggare label för prioriteten
function getPriorityLabel(priority: Priority): string {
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
function getStatusLabel(status: TaskStatus): string {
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
function getTaskCount(tasks: Task[]): number {
    return tasks.length;
}

// Presentation
function displayTasks(tasks: Task[]): void {
console.log(`
===========================
        TASK TRACKER
===========================
`);

if (tasks.length === 0) {
    console.log("No tasks available.");
} else {
    tasks.forEach((task, i) => {
        const displayDescription = task.description ?? "No description provided";
        const formattedDate = new Date(task.createdAt).toLocaleDateString("sv-SE");
        console.log(`${i + 1}. ${task.title}`);
        console.log("-------------------------");
        console.log(`Description: ${displayDescription}`);
        console.log(`Priority: ${getPriorityLabel(task.priority)}`);
        console.log(`Status: ${getStatusLabel(task.status)}`);
        console.log(`Estimated time: ${task.estimatedMinutes}`);
        console.log(`Spent time: ${task.spentMinutes} minutes`);
        if (task.estimatedMinutes - task.spentMinutes < 0) {
            console.log(`Remaining time: 0 minutes`);
            console.log(`Exceeded time: ${task.spentMinutes - task.estimatedMinutes} minutes`);
        }
        else console.log(`Remaining time: ${task.estimatedMinutes - task.spentMinutes} minutes`);
        console.log(`Created: ${formattedDate};
            
            `);
    });
}

console.log(`
--------------------------
Total tasks: ${getTaskCount(tasks)}
==========================
`);
}

function getBackup(tasks: Task[]): Task[] {
    const backup = structuredClone(tasks)
    return backup;
}

function displayStatistics(): void {
    const totalTasks = getTaskCount(tasks);
    const completedTasks = getCompletedTasks().length;
    const pendingTasks = getPendingTasks().length;

    let completionRate = 0;
    if (totalTasks > 0) {
       completionRate = (completedTasks/totalTasks)*100
    }

    console.log(`
================================
          STATISTICS
================================

Total tasks: ${totalTasks}
Completed: ${completedTasks}
Pending: ${pendingTasks}
Completion rate: ${completionRate.toFixed(0)}%

================================
`);
}

/******************/
/*  Applikationer */
/******************/

console.log("\n--- Empty application ---");
displayStatistics();
displayTasks(tasks);

console.log("\n--- Add tasks ---");

const firstTask = addTask(
    "Learn TypeScript",
    "high",
    60,
    "Practice TypeScript fundamentals"
);

const secondTask = addTask(
    "Practice CSS",
    "medium",
    45
);

const thirdTask = addTask(
    "Learn Git",
    "low",
    30
);

const fourthTask = addTask(
    "Update portfolio",
    "medium",
    120,
    "Add recent projects to portfolio"
);

const fifthTask = addTask(
    "Read documentation",
    "low",
    30
);

displayTasks(tasks);

console.log("\n--- Find task ---");

if (firstTask) {
    console.log(getTaskById(firstTask.id));
}

console.log("\n--- Update task ---");
if (secondTask) {
    console.log(getTaskById(secondTask.id));
    updateTask(
        secondTask.id,
        "Practice modern CSS",
        "high",
        90,
        "Practice Flexbox and Grid"
    );
    console.log("\n--- After Update ---");
    console.log(getTaskById(secondTask.id));
}

console.log("\n--- Register spent time ---");

if (firstTask) {
    addSpentTime(firstTask.id, 30);
    addSpentTime(firstTask.id, 40);
}

if (secondTask) {
    addSpentTime(secondTask.id, 20);
}

if (thirdTask) {
    addSpentTime(thirdTask.id, 15);
}


console.log("\n--- Update task statuses ---");

if (firstTask) {
    updateTaskStatus(firstTask.id, "in-progress");
    updateTaskStatus(firstTask.id, "completed");
}

if (secondTask) {
    updateTaskStatus(secondTask.id, "in-progress");
}

if (thirdTask) {
    updateTaskStatus(thirdTask.id, "in-progress");
    updateTaskStatus(thirdTask.id, "todo");
}

if (fourthTask) {
    updateTaskStatus(fourthTask.id, "completed");
}

console.log("\n--- Remove task ---");

if (fifthTask) {
    removeTask(fifthTask.id);
}

console.log("\n--- Updated task list ---");
displayTasks(tasks);

console.log("\n--- Search results: learn ---");
displayTasks(searchTasks("learn"));

console.log("\n--- Search results: LEARN ---");
displayTasks(searchTasks("LEARN"));

console.log("\n--- Search results non exicting task (Python) ---");
displayTasks(searchTasks("Python"));
 
console.log("\n--- To do tasks ---");
displayTasks(getTasksByStatus("todo"));

console.log("\n--- In progress tasks ---");
displayTasks(getTasksByStatus("in-progress"));

console.log("\n--- Completed tasks ---");
displayTasks(getCompletedTasks());

console.log("\n--- Pending tasks ---");
displayTasks(getPendingTasks());


console.log("\n--- Sorted tasks ---");
displayTasks(getSortedTasks());


console.log("\n--- Original task order ---");
displayTasks(tasks);

console.log("\n--- Application statistics ---");
displayStatistics();

console.log("\n--- Create backup ---");
const backupTasks = getBackup(tasks);

console.log("\n--- Modify first backup task ---");
const backupTask = backupTasks[0];

if (backupTask) {
    backupTask.title = "Modified backup task";
    backupTask.priority = "low";
    backupTask.status = "todo";
}

console.log("Original tasks:");
displayTasks(tasks);

console.log("\nBackup tasks:");
displayTasks(backupTasks);

console.log("\n--- Test adding with invalid task information ---");
addTask("", "medium", 30);
addTask("   ", "medium", 30);
addTask("Invalid estimated time", "medium", -10);
addTask("Zero estimated time", "medium", 0);
addTask("Invalid number", "medium", NaN);


console.log("\n--- Test updating with invalid task information ---");
if (firstTask) {
    updateTask(firstTask.id, "", "high", 60);
    updateTask(firstTask.id, "Invalid update", "high", -20);
}

console.log("\n--- Test invalid spent time ---");
if (firstTask) {
    addSpentTime(firstTask.id, -10);
    addSpentTime(firstTask.id, 0);
    addSpentTime(firstTask.id, NaN);
}

console.log("\n--- Test invalid IDs ---");
console.log(getTaskById("invalid-id"));
updateTask("invalid-id", "Unknown task", "medium", 30);
updateTaskStatus("invalid-id", "completed");
addSpentTime("invalid-id", 20);
removeTask("invalid-id");

console.log("\n--- Final task list ---");

displayTasks(tasks);
displayStatistics();
