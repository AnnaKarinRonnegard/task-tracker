/*************/
/*   Types   */
/*************/

type Task = {
    id: string;
    title: string;
    description?: string;
    priority: number;
    isCompleted: boolean;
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


// Lägga till en uppgift
function addTask(title: string, priority: number, estimatedMinutes: number, description?: string):Task | undefined {

    if (title.trim()==="") {
         console.log("The title cant be empty!");
        return undefined;
    }
    if (![1, 2, 3].includes(priority)) {
        console.log("Priority must be 1, 2 or 3!");
        return undefined;
    }
    if (!Number.isFinite(estimatedMinutes) || estimatedMinutes <= 0) {
        console.log("Estimated minutes must be a positiv number!");
        return undefined;
    }
    const task: Task = {
        id: crypto.randomUUID(),
        title: title.trim(),
        description: description?.trim() || undefined,
        priority,
        estimatedMinutes,
        spentMinutes: 0,
        isCompleted: false,
        createdAt: new Date().toISOString()
    }
    tasks.push(task);
    console.log(`Task added: ${task.title}`);
    return task
}

function getTasks(): Task[] {
    return tasks
}

function getTaskById(id: string): Task | undefined {
    return tasks.find((task) => task.id === id);
}


function updateTask(
    id: string,
    title: string,
    priority: number,
    estimatedMinutes: number,
    description?: string
): void
{
    if (title.trim()==="") {
         console.log("The title cant be empty!");
        return
    }
    if (![1, 2, 3].includes(priority)) {
        console.log("Priority must be 1, 2 or 3!");
        return
    }
    if (!Number.isFinite(estimatedMinutes) || estimatedMinutes <= 0) {
        console.log("Estimated minutes must be a positiv number!");
        return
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

function completeTask(id: string) {
    const task = getTaskById(id);
    if(!task) {
        console.log("Task not found");
        return
    }
    task.isCompleted = true;
    console.log(`Task completed: ${task.title}`);
}

function reopenTask(id: string) {
    const task = getTaskById(id);
    if(!task) {
        console.log("Task not found");
        return
    }
    task.isCompleted = false;
    console.log(`Task is not completed: ${task.title}`);
}

function addSpentTime(id: string, spentTime: number) {
    const task = getTaskById(id);
    if(!task) {
        console.log("Task not found");
        return
    }
    if (spentTime < 0) {
        console.log("Spent time cant be negativ");
        return
    }
    task.spentMinutes += spentTime;
    console.log(`Added ${spentTime} to ${task.title}`)
}

function removeTask(id: string) {
    const index = tasks.findIndex((task) => task.id === id)
    console.log(index)
    if (index === -1) {
        console.log("Task not found!")
        return
    }
    const taskToRemove = tasks[index].title;
    tasks.splice(index, 1);
    console.log(`Task removed: ${taskToRemove}`);
}

function searchTasks(query: string): Task[] {
    const searchQuery = query.toLowerCase();
    return tasks.filter((task) => task.title.toLowerCase().includes(searchQuery));
}

function getCompletedTasks(): Task[] {
    const completedTasks = tasks.filter((task) => task.isCompleted);
    return completedTasks;
}

function getPendingTasks(): Task[] {
    const pendingTasks = tasks.filter((task) => !task.isCompleted);
    return pendingTasks;
}

function getSortedTasks(): Task[] {
    const sortedTasks = tasks.toSorted(
        (a, b) => a.title.localeCompare(b.title)
    );
    return sortedTasks
}

function getPriorityLabel(priority: number): string {
    switch (priority) {
        case 1:
            return "Low";

        case 2:
            return "Medium";

        case 3:
            return "High";

        default:
            return "Unknown";
    }
}

function getStatusLabel(isCompleted: boolean): string {
    return isCompleted ? "Completed" : "Not completed";
}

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
        console.log(`${i + 1}. ${task.title}`);
        console.log("-------------------------");
        console.log(`Description: ${task.description}`);
        console.log(`Priority ${getPriorityLabel(task.priority)}`);
        console.log(`Status: ${getStatusLabel(task.isCompleted)}`);
        console.log(`Estimated time: ${task.estimatedMinutes}`);
        console.log(`Spent time: ${task.spentMinutes} minutes`);
        if (task.estimatedMinutes - task.spentMinutes < 0) {
            console.log(`Remaining time: 0 minutes`);
            console.log(`Exceeded time: ${task.spentMinutes - task.estimatedMinutes} minutes`);
        }
        else console.log(`Remaining time: ${task.estimatedMinutes - task.spentMinutes} minutes`);
        const formattedDate = new Date(task.createdAt).toLocaleDateString("sv-SE");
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

console.log("\n--- Display empty list ---");
displayTasks(tasks);

console.log("\n--- Display Statisatics empty list ---")
displayStatistics()

console.log("\n--- Add tasks ---");

const firstTask = addTask("Learn TypeScript", 3, 60, "Practice TypeScript fundamentals");
const secondTask = addTask("Practice CSS", 2, 45);
const thirdTask = addTask("Learn Git", 1, 30);
const fourthTask = addTask("Learn Git", 1, 30);
const fifthTask = addTask("Vovven", 1, 30);

addTask("", 2, 30);
addTask("   ", 2, 30);
addTask("Invalid priority", 5, 30);
addTask("Invalid time", 2, -10);

console.log(tasks);

if (firstTask) {
console.log("Search by id");
console.log(getTaskById(firstTask.id));
}

console.log("\n--- Update task ---");
if (firstTask) {
    updateTask(
        firstTask.id,
        "Practice modern CSS",
        3,
        90,
        "Practice Flexbox and Grid"
    );
}
console.log(firstTask);

console.log("\n--- Complete task ---");
if (secondTask) {
    completeTask(secondTask.id);
}
console.log(secondTask);

console.log("\n--- Reopen task ---");
if (secondTask) {
    reopenTask(secondTask.id);
}
console.log(secondTask);

console.log("\n--- Add spent time task ---");
if (secondTask) {
    addSpentTime(secondTask.id, 30);
}

console.log(secondTask);

console.log("\n--- Add spent negativ time task ---");
if (secondTask) {
    addSpentTime(secondTask.id, -10);
}

console.log("\n--- Remove Task ---");
if (thirdTask) {
    removeTask(thirdTask.id);
    removeTask("4");
}

console.log("\n--- Search Function ---");
console.log(searchTasks("learn"));
console.log(searchTasks("PRACTICE"));
console.log(searchTasks("practice"));
console.log(searchTasks("something else"));


console.log("\n--- Complete task ---");
if (secondTask) {
    completeTask(secondTask.id);
}

console.log("\n--- Comleted tasks ---");
console.log(getCompletedTasks());
console.log("\n--- Pending tasks ---");
console.log(getPendingTasks());

console.log("\n---Sorted tasks ---");
console.log(getSortedTasks());

console.log("\n--- Test exceeded time task ---");
if (secondTask) {
    addSpentTime(secondTask.id, 50);
}

displayTasks(tasks);

console.log("\n--- Get a backup ---");
const backupTasks = getBackup(tasks);
const backupTask = backupTasks[0];

console.log("\n--- Modify backup ---");
if (backupTask) {
    backupTask.title = "Modified backup task";
}

console.log("\n--- Original ---");
displayTasks(tasks);
console.log("\n--- Modified backup ---");
displayTasks(backupTasks);

console.log("\n--- Display Statisatics ---")
displayStatistics()