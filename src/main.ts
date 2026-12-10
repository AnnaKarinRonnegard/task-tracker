/************************/
/* Data */
/************************/

const tasks: string[] = [
    "Learn TypeScript",
    "Practice CSS",
    "Learn Git",
    "Update portfolio",
    "Read documentation"
];

/****************/
/*  Funktioner  */
/****************/

// Kontrollera om en uppgift finns
function taskExists(task: string): boolean {
    return tasks.includes(task);
}

// Lägga till en uppgift
function addTask(newTask: string) {
    const newTaskTrimmed = newTask.trim();
        if (newTaskTrimmed === "") {
        console.log("Task title cannot be empty!");
        return;
    }

    if (!tasks.includes(newTaskTrimmed)) {
        tasks.push(newTaskTrimmed);
        console.log(`Task added: ${newTaskTrimmed}`);
    } else {
        console.log(`Task already exists!`);
    }
}

// Ta bort en uppgift
function removeTask(taskToRemove: string) {
    const index = tasks.indexOf(taskToRemove);
    if (index !== -1) {
        tasks.splice(index, 1);
        console.log(`Task removed: ${taskToRemove}`);
    } else {
        console.log("Task not found!");
    }
}

// Räkna antalet uppgifter
function getTaskCount(countArray: string[] = tasks): number {
    return countArray.length;
}

// Sök efter en uppgift
function searchTasks(query: string) {
    const searchQuery = query.toLowerCase();
    return tasks.filter(
        (task) => task.toLowerCase().includes(searchQuery)
    )
}

// Sortera arrayen
function getSortedTasks(): string[] {
    const sortedTasks = tasks.toSorted();
    return sortedTasks;
}

// Presentation
function displayTasks(taskArray: string[] = tasks): void {
console.log(`
===========================
        TASK TRACKER
===========================
`);

if (taskArray.length === 0) {
    console.log("No tasks available.");
} else {
    taskArray.forEach((task, i) => {
        console.log(`${i + 1}. ${task}`)
    });
}

console.log(`
--------------------------
Total tasks: ${getTaskCount(taskArray)}
==========================
`);
}

// Skapa en kopia
function getBackup(): string[] {
    const backupTasks = [...tasks];
    return backupTasks;
}

// Ta bort alla uppgifter
function clearTasks(): void {
    tasks.splice(0)
    console.log("All tasks removed!")
}

// Omvandla uppgiterna till versaler
function getTaskTitles(): string[] {
        return tasks.map(
            (task) => task.toUpperCase()
    )
}

// Skapa array med titelnamn längd
function getTaskTitleLength(): number[] {
    return tasks.map(
        (task) => task.length
    )
}

/*********************/
/*    Applikation    */
/*********************/

console.log("\n--- Add tasks ---");
addTask("Learn React");
addTask("Learn React");
addTask("");
addTask("   ");
addTask("  Learn Python  ");

console.log("\n--- Remove tasks ---");
removeTask("Practice CSS");
removeTask("Learn Java");

console.log("\n--- Check if task exist ---");
console.log(`Learn Git exists: ${taskExists("Learn Git")}`);
console.log(`Learn Java exists: ${taskExists("Learn Java")}`);

console.log("\n--- All tasks ---");
displayTasks();

console.log("\n--- Count tasks ---");
console.log(`Total tasks: ${getTaskCount()}`);

console.log("\n--- Search for the word learn ---");
const searchResults = searchTasks("learn");
console.log(searchResults);

console.log("\n--- More search... ---");
console.log(searchTasks("LEARN"));
console.log(searchTasks("css"));
console.log(searchTasks("portfolio"));
console.log(searchTasks("something"));

console.log("\n--- Test of sorted copy ---");
console.log("Original tasks:");
console.log(tasks);
console.log("Sorted tasks:");
console.log(getSortedTasks());

console.log("\n--- Display of different array's ---");
displayTasks();
displayTasks(searchTasks("learn"));
displayTasks(getSortedTasks());

console.log("\n--- Backup with x-tra task added ---");
const backupTasks = getBackup();
backupTasks.push("Gå ut med vovven");

console.log("Backup tasks: ");
displayTasks(backupTasks);

console.log("Original tasks: ");
displayTasks();

console.log("\n--- Clean the array ---");
clearTasks();
displayTasks();

console.log("\n--- Add some tasks again ---");
addTask("Learn TypeScript");
addTask("Learn Git");

displayTasks();

console.log("\n--- Testa UpperCase names ---");
displayTasks(getTaskTitles());

console.log("\n--- Check the original ---");
displayTasks();

console.log("\n--- Display with the length of the task-names ---");
console.log(getTaskTitleLength());