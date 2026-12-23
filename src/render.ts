
import type { Task, TaskStatus} from "./types.js";
import { getPriorityLabel, getStatusLabel, updateTaskStatus, addSpentTime, removeTask, searchTasks, getSortedTasks, getTasksSortedByPriority, getTaskCount, getCompletedTasks, getTasksByStatus, getTasks} from "./tasks.js";
import { showFeedback, showFormError } from "./events.js";

const tasks = getTasks();

export let editingTaskId: string | null = null; //Används som flagga om en "task" ska adderas eller uppdateras vid inläsning av formulär för ny/editerad uppgift

//Skapa ett kort
export function createTaskCard(task: Task): HTMLLIElement {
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

    //Lägga in tidsaspekter
    const time = document.createElement("div");
    time.classList.add("task-time");
    const estimateTime = document.createElement("span");
    estimateTime.textContent = `Estimated: ${task.estimatedMinutes} minutes`;
    const spentTime = document.createElement("span");
    spentTime.textContent = `Spent: ${task.spentMinutes} minutes`;

    let remTime = 0;
    let excTime = 0;
    if (task.spentMinutes < task.estimatedMinutes) {
        remTime = task.estimatedMinutes - task.spentMinutes;
    }
    else {
        excTime = task.spentMinutes - task.estimatedMinutes;
    }

    const remainingtTime = document.createElement("span");
    remainingtTime.textContent = `Remaining: ${remTime} minutes`;

    const exceededTime = document.createElement("span");
    exceededTime.classList.add("time-exceeded");
    exceededTime.textContent = `Exceeded: ${excTime} minutes`;
    
    if (!excTime) {
        time.append(estimateTime, spentTime, remainingtTime)
        taskCard.append
    }
    else {
        time.append(estimateTime, spentTime, remainingtTime, exceededTime)
    }

    taskCard.append(time);


    // Skapa datum information
    const createdDate = document.createElement("p");
    createdDate.classList.add("task-date");

    const formattedDate = new Date(
        task.createdAt
    ).toLocaleDateString("sv-SE");

    createdDate.textContent = `Created: ${formattedDate}`;
    taskCard.append(createdDate);

    
    //Skapa status uppdaterings drop-down
    const statusSelect = document.createElement("select");
    statusSelect.setAttribute("aria-label", `Change status for ${task.title}`);

    const statuses: TaskStatus[] = [
        "todo",
        "in-progress",
        "completed"
    ];

    statuses.forEach((status) => {
        const option = document.createElement("option");
        option.value = status;
        option.textContent = getStatusLabel(status);
        statusSelect.append(option);
    });

    statusSelect.value = task.status; //Sätter start-värdet till befintligt värde

    statusSelect.addEventListener("change", () => {
        const newStatus = statusSelect.value;

        if (
            newStatus === "todo" ||
            newStatus === "in-progress" ||
            newStatus === "completed"
        ) {
            updateTaskStatus(task.id, newStatus);
            showFeedback("");
            renderApp();
        }

    })

    //skapa div med statusSelect, time-button edit-button och delete button
    const actions = document.createElement("div");
    actions.classList.add("task-actions");

    
    // Skapa add time button

    const addTimeButton = document.createElement("button");
    addTimeButton.type = "button";
    addTimeButton.textContent = "+15 min";
    addTimeButton.classList.add("button");

    addTimeButton.setAttribute(
        "aria-label",
        `Add 15 minutes to ${task.title}`
    );

    addTimeButton.addEventListener("click", () => {
        addSpentTime(task.id, 15);
        showFeedback("");
        renderApp();
    });

    // Skapa Edit button
    const editButton = document.createElement("button");

    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.classList.add("button");

    editButton.setAttribute(
        "aria-label",
        `Edit ${task.title}`
    );

    editButton.addEventListener("click", () => {
        openTaskForm(task);
    })

    // Skapa Delete button
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";

    deleteButton.classList.add("button", "button-danger");

    deleteButton.addEventListener("click", () => {
        removeTask(task.id);
        showFeedback("");
        renderApp();
    });

    //Lägga in status-uppdatering och delete-knappen i taskCard
    actions.append(statusSelect, addTimeButton, editButton, deleteButton);
    taskCard.append(actions);

    return taskCard;
}
    //Filtrerar det som  ska renderas (behövs efter sök med olika val)
export function getVisibleTasks(): Task[] {

    const searchInput = document.querySelector<HTMLInputElement>("#task-search");
    const statusFilter = document.querySelector<HTMLSelectElement>("#status-filter");
    const priorityFilter = document.querySelector<HTMLSelectElement>("#priority-filter");
    const sortOrder = document.querySelector<HTMLSelectElement>("#sort-order");

    const query = searchInput?.value ?? "";
    const status = statusFilter?.value ?? "all";
    const priority = priorityFilter?.value ?? "all";
    const sort = sortOrder?.value ?? "default";

    let visibleTasks = searchTasks(query);

    if (status !== "all") {
        visibleTasks = visibleTasks.filter((task) => task.status === status);
    }

    if (priority !== "all") {
        visibleTasks = visibleTasks.filter((task) => task.priority === priority);
    }

    switch (sort) {
        case "title":
            visibleTasks = getSortedTasks(visibleTasks);
            break;

        case "priority":
            visibleTasks = getTasksSortedByPriority(visibleTasks);
            break;
    }

    return visibleTasks;
}


    //Visar formulär för addTask och updateTask
export function openTaskForm(task?: Task): void {
    const form =
        document.querySelector<HTMLFormElement>(
            "#task-form"
        );

    const formSection =
        document.querySelector<HTMLElement>(
            "#task-form-section"
        );

    const formHeading =
        document.querySelector("#form-heading");

    const titleInput =
        document.querySelector<HTMLInputElement>(
            "#task-title"
        );

    const descriptionInput =
        document.querySelector<HTMLTextAreaElement>(
            "#task-description"
        );

    const priorityInput =
        document.querySelector<HTMLSelectElement>(
            "#task-priority"
        );

    const estimatedMinutesInput =
        document.querySelector<HTMLInputElement>(
            "#task-estimated-minutes"
        );

    resetExampleTaskText();

    if (
        !form ||
        !formSection ||
        !formHeading ||
        !titleInput ||
        !descriptionInput ||
        !priorityInput ||
        !estimatedMinutesInput
    ) {
        return;
    }

    form.reset();
    showFormError("");
    showFeedback("");

    if (task) {
        editingTaskId = task.id;

        formHeading.textContent = "Edit task";

        titleInput.value = task.title;
        descriptionInput.value = task.description ?? "";
        priorityInput.value = task.priority;
        estimatedMinutesInput.valueAsNumber =
            task.estimatedMinutes;
    } else {
        editingTaskId = null;

        formHeading.textContent = "New task";
    }

    formSection.hidden = false;
}

//Döljer formulär för add- respektive updateTask
export function closeTaskForm(): void {
    const form = document.querySelector<HTMLFormElement>("#task-form");
    const formSection = document.querySelector<HTMLElement>("#task-form-section");
    editingTaskId = null;

    if (form && formSection) {
        form.reset();
        showFormError("");
        formSection.hidden = true;
    }
}


//Skriver ut korten
export function renderTasks(taskList: Task[] = tasks): void {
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

//Renderar översikten
export function renderStatistics(): void {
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

    // Räkna ut "Overall progress"
    let completionRate = 0;
    if (totalTasks > 0) {
        completionRate = Math.round((completedTasks / totalTasks) * 100)
    }

     // Updatera "Overall progress"
    const progress = document.querySelector<HTMLProgressElement>("#completion-progress");
    const completionRateText = document.querySelector("#completion-rate");

    if (progress) {
        progress.value = completionRate;
        progress.innerText = `${completionRate}%`;
    }
    
    if (completionRateText) {
        completionRateText.textContent = `${completionRate}%`;
    }

}

export function resetExampleTaskText() {
    const exampleError = document.querySelector("#example-error");
    if (exampleError) exampleError.textContent=("");
    showFeedback("");
}

//OBS renderTasks med getVisibleTasks()
export function renderApp(): void {
    resetExampleTaskText();
    renderTasks(getVisibleTasks()); //Visar aktuella kort
    renderStatistics();
}

