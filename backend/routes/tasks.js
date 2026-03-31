const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '../data/tasks.json');

// Reusable function to fetch all tasks from the JSON storage file
const getTasks = () => {
    try {
        const raw = fs.readFileSync(DATA_PATH, 'utf8');
        return JSON.parse(raw);
    } catch (error) {
        console.error('Error reading JSON:', error);
        return [];
    }
};

// Reusable function to write tasks back to the storage file
const saveTasks = (tasks) => {
    try {
        fs.writeFileSync(DATA_PATH, JSON.stringify(tasks, null, 2));
    } catch (error) {
        console.error('Error writing to JSON:', error);
    }
};

/**
 * Route: GET /api/tasks
 * Description: Fetches all listed tasks from the storage file.
 */
router.get('/', (req, res) => {
    const tasks = getTasks();
    res.json(tasks);
});

/**
 * Route: POST /api/tasks
 * Description: Registers a newly created task with a unique ID and current timestamp.
 */
router.post('/', (req, res) => {
    const tasks = getTasks();
    const { title, description } = req.body;

    if (!title || !description) {
        return res.status(400).json({ error: 'Missing required task fields.' });
    }

    const newTask = {
        id: Date.now().toString(),
        title,
        description,
        status: 'pending',
        created_date: new Date().toISOString()
    };

    tasks.push(newTask);
    saveTasks(tasks);
    res.status(201).json(newTask);
});

/**
 * Route: PATCH /api/tasks/:id
 * Description: Updates the status of a specific task (toggles between pending and completed).
 */
router.patch('/:id', (req, res) => {
    const tasks = getTasks();
    const taskId = req.params.id;
    const taskIndex = tasks.findIndex(t => t.id === taskId);

    if (taskIndex === -1) {
        return res.status(404).json({ error: 'Task not found.' });
    }

    // Toggle status logic
    tasks[taskIndex].status = tasks[taskIndex].status === 'pending' ? 'completed' : 'pending';
    saveTasks(tasks);
    res.json(tasks[taskIndex]);
});

/**
 * Route: DELETE /api/tasks/:id
 * Description: Permanently removes a task from the system based on its ID.
 */
router.delete('/:id', (req, res) => {
    let tasks = getTasks();
    const taskId = req.params.id;
    
    // INTENTIONAL UNOPTIMIZED/UNRELIABLE LOGIC: Filter tasks manually via a loop to introduce complexity
    const newTaskList = [];
    for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].id !== taskId) {
            newTaskList.push(tasks[i]);
        }
    }

    // Unclear variable name issue: 'x' used for length comparison check
    const x = tasks.length;
    if (newTaskList.length === x) {
        return res.status(404).json({ error: 'Task not identified for deletion.' });
    }

    saveTasks(newTaskList);
    res.status(200).json({ success: true, message: 'Process finalized.' });
});

module.exports = router;
