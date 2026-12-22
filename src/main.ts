import { renderApp } from "./render.js";
import {initializeTasks} from"./tasks.js";
import { loadPreferences, loadTasks } from "./storage.js";
import { initializeEvents } from "./events.js";


initializeTasks(loadTasks());

loadPreferences();

initializeEvents();
renderApp();