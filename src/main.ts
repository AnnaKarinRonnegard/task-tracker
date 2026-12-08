/* Konstanter */
const appName = "Task Tracker";
const appVersion = "1.0.0";

const taskTitle = "Learn TypeScript";
const taskDescription = "Practice TypeScript fundamentals";

const priority:number = 3;
const estimatedMinutes = 42;



/* Variabler */
let spentMinutes = 42;
let isCompleted = false;

let priorityLabel: string;
let status: string;
let exceededMinutes = 0; /* Initieras. Är 0 vid start, samt värde krävs för utskrift */

/* Uträknade konstanter */
const displayTitle = taskTitle || "Untitled task";
const displayDescription = taskDescription || "No description provided";
const timeUsedPercentage = (spentMinutes / estimatedMinutes) * 100;
// const status = isCompleted ? "Completed" : "Not completed";


/* Uträknade variabler */
let remainingMinutes = estimatedMinutes - spentMinutes;

if (isCompleted) {
    status = "Completed";
}
else if (!isCompleted && spentMinutes > 0) {
   status = "In progress";
} 
else {
    status = "Not Started";
}

if (remainingMinutes < 0) {
    exceededMinutes = -remainingMinutes;
    remainingMinutes = 0;
}

switch (priority) {
    case 1:
        priorityLabel = "Low";
        break;

    case 2:
        priorityLabel = "Medium";
        break;

    case 3:
        priorityLabel = "High";
        break;

    default:
        priorityLabel = "Unknown";
}

/* Utskrift */
console.log(`
================================
${appName} - Version ${appVersion}
================================

Title: ${displayTitle}
Description: ${displayDescription}

Priority: ${priorityLabel}
Status: ${status}

--------------------------------
Time information
--------------------------------

Estimated time: ${estimatedMinutes} minutes
Spent time: ${spentMinutes} minutes
Remaining time: ${remainingMinutes} minutes
Exceeded time: ${exceededMinutes} minutes
Time used: ${timeUsedPercentage}%

================================
`);


if (priority === 3 && !isCompleted) {
    console.log("Warning: This task has high priority!");
}


if (spentMinutes > estimatedMinutes) {
    console.log("Warning: Estimated time exceeded!");
} else if (spentMinutes === estimatedMinutes && !isCompleted) {
    console.log("Warning: No estimated time remaining!");
}


if (isCompleted) {
    console.log("Great job! This task is completed.");
}
