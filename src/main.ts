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
function getTaskCount(taskList: Task[] = tasks): number {
    return taskList.length;
}


function getBackup(tasks: Task[]): Task[] {
    const backup = structuredClone(tasks)
    return backup;
}

function createTaskCard(task: Task): HTMLLIElement {
    const taskCard = document.createElement("li");

    taskCard.classList.add("task-card");
    taskCard.dataset.taskId = task.id;

    const header = document.createElement("div");
    header.classList.add("task-header");

    const content = document.createElement("div");

    const title = document.createElement("h3");
    title.textContent = task.title;

    const description = document.createElement("p");
    description.classList.add("task-description");

    description.textContent =
        task.description ?? "No description provided";

    content.append(title, description);
    header.append(content);

    taskCard.append(header);

    const meta = document.createElement("div");
    meta.classList.add("task-meta");

    const priority = document.createElement("span");

    priority.classList.add("badge", `priority-${task.priority}`);

    priority.textContent = `${getPriorityLabel(task.priority)} priority`

    const status = document.createElement("span");

    status.classList.add("badge", `status-${task.status}`);

    status.textContent = getStatusLabel(task.status);

    meta.append(priority, status);

    taskCard.append(meta);

    const time = document.createElement("div");
    time.classList.add("task-time");
    const estimateTime = document.createElement("span");
    estimateTime.textContent = `Estimated time: ${task.estimatedMinutes} minutes`;
    const spentTime = document.createElement("span");
    spentTime.textContent = `Spent time: ${task.spentMinutes} minutes`;
    let remTime = 0;
    let excTime = 0;
    if (task.spentMinutes < task.estimatedMinutes) {
        remTime = task.estimatedMinutes - task.spentMinutes;
    }
    else {
        excTime = task.spentMinutes - task.estimatedMinutes;
    }

    const remainingtTime = document.createElement("span");
    remainingtTime.textContent = `Remaining time: ${remTime} minutes`;

    const exceededTime = document.createElement("span");
    exceededTime.classList.add("time-exceeded");
    exceededTime.textContent = `Exceeded time: ${excTime} minutes`;
    
    if (!excTime) {
        taskCard.append(estimateTime, spentTime, remainingtTime)
    }
    else {
         taskCard.append(estimateTime, spentTime, remainingtTime, exceededTime)
    }


    return taskCard;

}

function renderTasks(taskList: Task[] = tasks): void {
    const taskListElement = document.querySelector("#task-list");

    const emptyState = document.querySelector<HTMLElement>("#empty-state");

    if (!taskListElement || !emptyState) {
        return;
    }

    emptyState.hidden = taskList.length !== 0;

    taskListElement.replaceChildren();

    const taskCount = document.getElementById("task-count");
    const noOfTasks = getTaskCount(taskList);
    if (taskCount) {
        if (noOfTasks === 1 ) {
            taskCount.textContent = `${noOfTasks} task`;
        }
        else {
            taskCount.textContent = `${noOfTasks} tasks`;
        }
    }

    taskList.forEach((task) => {
        const taskCard = createTaskCard(task);
        taskListElement.append(taskCard);
    })
}

function renderStatistics(): void {
    const totalTasks = getTaskCount();

    const completedTasks =
        getCompletedTasks().length;

    const todoTasks =
        getTasksByStatus("todo").length;

    const inProgressTasks =
        getTasksByStatus("in-progress").length;

    const totalElement =
        document.querySelector("#total-tasks");

    const completedElement =
        document.querySelector("#completed-tasks");

    const todoElement =
        document.querySelector("#todo-tasks");

    const inProgressElement =
        document.querySelector("#in-progress-tasks");

    if (totalElement) {
        totalElement.textContent = String(totalTasks);
    }

    if (completedElement) {
        completedElement.textContent =
            String(completedTasks);
    }
    if (todoElement) {
        todoElement.textContent =
            String(todoTasks);
    }
    if (inProgressElement) {
        inProgressElement.textContent =
            String(inProgressTasks);
    }
}


/******************/
/*  Applikationer */
/******************/


const firstTask = addTask(
    "Learn TypeScript",
    "high",
    60,
    "Practice TypeScript fundamentals"
);

const secondTask = addTask(
    "Practice modern CSS",
    "low",
    90,
);

const thirdTask = addTask(
    "Learn Python",
    "low",
    100,
    "Practice basic Python"
);

const fourthTask = addTask(
    "Update portfolio",
    "medium",
    120,
    "Add recent projects to portfolio"
);

if (secondTask) {
    updateTaskStatus(secondTask.id, "in-progress");
    addSpentTime(secondTask.id, 20);
}

if (thirdTask) {
    updateTaskStatus(thirdTask.id, "todo");7
    addSpentTime(thirdTask.id, 110);
} 


if (fourthTask) {
    updateTaskStatus(fourthTask.id, "completed");
    addSpentTime(fourthTask.id, 70);
}



renderTasks();
renderStatistics();