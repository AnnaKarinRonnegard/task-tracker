// task array
const tasks: string[] = [
    "Learn TypeScript",
    "Practice CSS",
    "Learn Git",
    "Update portfolio",
    "Read documentation"
];

// Lägg till en uppgift
const newTask = "Learn Git";

if (!tasks.includes(newTask)) {
    tasks.push(newTask);
    console.log(`Task added: ${newTask}
`);
} else {
    console.log(`Task already exists!
`);
}

// Ta bort en uppgift
const taskToRemove = "Learn Git";
const index = tasks.indexOf(taskToRemove);

if (index !== -1) {
    tasks.splice(index, 1);
    console.log(`Task removed: ${taskToRemove}`);
} else {
    console.log("Task not found!");
}

// Sök efter en uppgift
const searchTask = "Learn Git";

console.log(`
Search: ${searchTask}`);

if (tasks.includes(searchTask)) {
    console.log("Result: Task found!");
} else {
    console.log("Result: Task not found!");
}

// Presentation
console.log(`
===========================
        TASK TRACKER
===========================
`);

if (tasks.length === 0) {
    console.log("No tasks available.");
} else {
    for (let i = 0; i < tasks.length; i++) {
        console.log(`${i + 1}. ${tasks[i]}`);
    }
}

console.log(`
--------------------------
Total tasks: ${tasks.length}
==========================
`);

// Skapa en kopia
const backupTasks = [...tasks];

// Lägga till en ny uppgift i kopian
backupTasks.push("Learn Python");

// Kontrollera kopian
console.log(`
Backup tasks:`);
console.log(backupTasks);

// Kontrollera att orginalet är intakt
console.log("Original tasks:");
console.log(tasks);
