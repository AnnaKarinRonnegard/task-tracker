import { openTaskForm, closeTaskForm, renderApp } from "./render.js";
import { validateTask, getTaskById, updateTask, addTask, getTasks, initializeTasks} from "./tasks.js";
import { savePreferences, saveTasks } from "./storage.js";
import { editingTaskId } from "./render.js";
import { fetchExampleTasks } from "./api.js";

function initializeExampleTasksEvents(): void {
    const exampleButton = document.querySelector<HTMLButtonElement>("#load-example-tasks-button");
    if (exampleButton) {        
        exampleButton.addEventListener("click", async () => {
            try {
                exampleButton.disabled = true;
                exampleButton.textContent = "Loading...";
                const exampleTasks = await fetchExampleTasks();
                if (getTasks().length > 0) {
                    showFeedback("");
                    showErrorLoadExemple("You can not load example tasks when not empty");
                }
                else {
                    if(exampleTasks != null) {
                        initializeTasks(exampleTasks);
                        renderApp();
                        if (!saveTasks()) {
                             throw new Error("Could not save example tasks");
                        }
                        else saveTasks();
                        showFeedback("Example tasks loaded successfully!");
                    }
                } 
            } catch(error) {
                showErrorLoadExemple("Could not load example tasks");
            }
            finally {
                exampleButton.disabled = false;
                exampleButton.textContent = "Load example tasks";
}
        });
    }
}


//Utskrifter från formulär vid addTask och upddateTask, anropas i initializeFormEvents().
export function showFormError(message: string): void {
    const errorElement = document.querySelector("#form-error");

    if (errorElement) {
        errorElement.textContent = message;
    }
}

export function showFeedback(message: string): void {
    const feedbackElement = document.querySelector("#app-feedback");

    if (feedbackElement) {
        feedbackElement.textContent = message;
    }
}

export function showErrorLoadExemple(message: string): void {
        const exampleError = document.querySelector("#example-error");

    if (exampleError) {
        exampleError.textContent = message;
    }
}

export function initilizeFormEvents(): void {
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
export function initializeEvents(): void {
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
    initializeExampleTasksEvents();
    initilizeFormEvents();
}