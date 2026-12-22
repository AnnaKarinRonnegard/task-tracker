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


interface UserPreferences {
    search: string;
    status: string;
    priority: string;
    sort: string;
}

/*************/
/*    Data   */
/*************/

//Array med uppgifter
const tasks: Task[] = [];

//Används för lagring av uppgifts-arrayen i localStorage
const STORAGE_KEY = "task-tracker-tasks";

//Används för lagring avsorterings val i localStorage
const PREFERENCES_STORAGE_KEY = "task-tracker-preferences";

let editingTaskId: string | null = null; //Används som flagga om en "task" ska adderas eller uppdateras vid inläsning av formulär för ny/editerad uppgift

/****************/
/*  Funktioner  */
/****************/

// Hantering av sparade uppgifter
function saveTasks(): void {
    try {
        const tasksJson = JSON.stringify(tasks);
        localStorage.setItem(STORAGE_KEY, tasksJson);
    } catch (error) {
        console.log("Could not save tasks:", error);
    }
}


function loadTasks(): Task[] {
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
function savePreferences(): void {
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

function loadPreferences(): void {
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

//Validera input till ny (addTask) eller editerad uppgift (uppdateTask)
function validateTask(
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
function addTask(title: string, priority: Priority, estimatedMinutes: number, description?: string):Task | undefined {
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

function getTasks(): Task[] {
    return tasks;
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
    saveTasks();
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
    saveTasks();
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
    saveTasks();
    console.log(`Task removed: ${taskToRemove}`);
}

//Filtrera ut alla completed tasks
function getCompletedTasks(): Task[] {
    const completedTasks = getTasksByStatus("completed");
    return completedTasks;
}

//Söka efter en task (titeln används)
function searchTasks(query: string): Task[] {
    const searchQuery = query.toLowerCase();
    savePreferences();
    return tasks.filter((task) => task.title.toLowerCase().includes(searchQuery));
}

//Filtrera ut uppgifter efter status
function getTasksByStatus(status: TaskStatus): Task[] {
    savePreferences();
    return tasks.filter((task) => task.status === status)
}

//Sorterar tasks efter title
function getSortedTasks(taskList: Task[] = tasks): Task[] {
    savePreferences()
    return taskList.toSorted((a, b) => a.title.localeCompare(b.title));
}

//Sorterar task efter priority
function getTasksSortedByPriority(taskList: Task[] = tasks): Task[] {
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


//Skapa ett kort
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
function getVisibleTasks(): Task[] {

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

/*******************/
/*    Rendering    */
/*******************/


//Utskrifter från formulär vid addTask och upddateTask, anropas i initializeFormEvents().
function showFormError(message: string): void {
    const errorElement = document.querySelector("#form-error");

    if (errorElement) {
        errorElement.textContent = message;
    }
}

function showFeedback(message: string): void {
    const feedbackElement = document.querySelector("#app-feedback");

    if (feedbackElement) {
        feedbackElement.textContent = message;
    }
}

//Visar formulär för addTask och updateTask
function openTaskForm(task?: Task): void {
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
function closeTaskForm(): void {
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

//Renderar översikten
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

//OBS renderTasks med getVisibleTasks()
function renderApp(): void {
    renderTasks(getVisibleTasks()); //Visar aktuella kort
    renderStatistics();
}

/*******************/
/*  Event handling */
/*******************/

function initilizeFormEvents(): void {
    const newTaskButton = document.querySelector<HTMLButtonElement>("#new-task-button");
    const formSection = document.querySelector<HTMLElement>("#task-form-section");
    const form = document.querySelector<HTMLFormElement>("#task-form");
    const titleInput = document.querySelector<HTMLInputElement>("#task-title");
    const descriptionInput = document.querySelector<HTMLTextAreaElement>("#task-description");
    const priorityInput = document.querySelector<HTMLSelectElement>("#task-priority");
    const estimatedMinutesInput = document.querySelector<HTMLInputElement>("#task-estimated-minutes");
    const cancelTaskButton = document.querySelector<HTMLButtonElement>("#cancel-task-button");

    if (newTaskButton && formSection) {
        newTaskButton.disabled = false;

        newTaskButton.addEventListener("click", () => {openTaskForm();})
    }

    if (cancelTaskButton) {
        cancelTaskButton.addEventListener("click", closeTaskForm);
    }

    if (form && titleInput && descriptionInput && priorityInput && estimatedMinutesInput) {
        form.addEventListener("submit", (event) => {
            event.preventDefault();

            // Tar bort tidigare error meddelande
            showFormError("");
            showFeedback("");
            
            // Läser in från formuläret
            const title = titleInput.value.trim();
            const description = descriptionInput.value.trim();
            const priority = priorityInput.value;
            const estimatedMinutes = estimatedMinutesInput.valueAsNumber;

            // Valiterar prioriteten
            if (priority !== "low" && priority !== "medium" && priority !== "high") {
                showFormError("Invalid priority!");
                return;
            }

            // Validarar ny uppgift (task)
            const validationError = validateTask(title, estimatedMinutes);

            if (validationError !== null) {
                showFormError(validationError);
                return;
            }


            let feedbackMessage: string;
            
            if (editingTaskId !== null) { // Om editeringsläge

                //editingTask sätts i openTaskForm()

                const existingTask = getTaskById(editingTaskId);
                if (!existingTask) {
                    showFormError("Task not found!");
                    return;
                }

                updateTask(
                    editingTaskId,
                    title,
                    priority,
                    estimatedMinutes, 
                    description
                );
                feedbackMessage = "Task updated successfully!";
            } else { // Om addreringsläge

                const task = addTask(
                    title,
                    priority,
                    estimatedMinutes,
                    description
                );

                if (!task) {
                    showFormError("Could not create task!");
                    return;
                }
                feedbackMessage = "Task created successfully!";
            }

            renderApp();
            closeTaskForm();
            showFeedback(feedbackMessage);
        })
    }
}

// Hanterar search (på titel) med status och prioritets val. 
// Reagerar på ändringar och renderar (med getVisibleTasks()) - se renderApp().
function initializeEvents(): void {
    const searchInput = document.querySelector<HTMLInputElement>("#task-search");
    const priorityFilter = document.querySelector<HTMLInputElement>("#priority-filter");
    const statusFilter = document.querySelector<HTMLSelectElement>("#status-filter");
    const sortAfter = document.querySelector<HTMLSelectElement>("#sort-order");

    if (searchInput) {
        searchInput.disabled = false;
        searchInput.addEventListener("input", () => {renderApp(); showFeedback("");});
    }

    if (priorityFilter) {
        priorityFilter.disabled = false;
        priorityFilter.addEventListener("change", () => {renderApp(); showFeedback("");});
    }

    if (statusFilter) {
        statusFilter.disabled = false;
        statusFilter.addEventListener("change", () => {renderApp(); showFeedback("");});
    }

        if (sortAfter) {
        sortAfter.disabled = false;
        sortAfter.addEventListener("change", () => {renderApp(); showFeedback("");});
    }

        // Create reset filters button

    const toolbar = document.querySelector(".toolbar");

    if (toolbar) {
        const resetButton =
            document.createElement("button");

        resetButton.type = "button";
        resetButton.id = "reset-filters";
        resetButton.textContent = "Reset filters";
        resetButton.classList.add("button");
        resetButton.classList.add("limit-height");


        // Handle reset filters


        resetButton.addEventListener("click", () => {
            if (searchInput) {
                searchInput.value = "";
            }

            if (statusFilter) {
                statusFilter.value = "all";
            }

            if (priorityFilter) {
                priorityFilter.value = "all";
            }
            if (sortAfter) {
                sortAfter.value = "default";
            }
            showFeedback("");
            savePreferences();
            renderApp();
        });
        toolbar.append(resetButton);
    }
    showFeedback("");
    //Initierar add- och uppdateTask formuläret
    initilizeFormEvents();
}

/******************/
/*  Applikationer */
/******************/

tasks.push(...loadTasks());

loadPreferences();

initializeEvents();
renderApp();