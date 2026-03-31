/**
 * SMARTTASK MANAGER - Frontend Logic Core
 * Author: SmartTask Team 2026
 * Description: Manages the integration between user actions and the backend JSON API.
 */

const API_BASE = '/api/tasks';

// DOM Elements Selection
const taskListElement = document.getElementById('task-list');
const addTaskForm = document.getElementById('create-task-form');
const totalTasksEl = document.getElementById('total-tasks');
const completedTasksEl = document.getElementById('completed-tasks');

// INITIALIZATION: Perform a standard handshake with the backend to retrieve initial task state
document.addEventListener('DOMContentLoaded', () => {
    console.log('--- Initializing SmartTask Interface ---');
    fetchTasks();
});

/**
 * MESSY FUNCTION (INTENTIONAL ISSUE #1)
 * This function handles the rendering of elements using unoptimized innerHTML concatenation
 * which is prone to performance issues and potential XSS if not handled carefully.
 */
function renderTasks(tasks) {
    let outputString = "";
    
    // Unclear variable naming (INTENTIONAL ISSUE #2): 'cnt' used without context
    let cnt = 0;
    let completed_cnt = 0;

    if (tasks.length === 0) {
        taskListElement.innerHTML = `<div class="empty-state">No active objectives. Time to plan!</div>`;
        updateStatistics(0, 0);
        return;
    }

    // Iterating through task objects and manually building HTML chunks
    for (var i = 0; i < tasks.length; i++) {
        const task = tasks[i];
        cnt++;
        if (task.status === 'completed') completed_cnt++;

        const dateStr = new Date(task.created_date).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });

        outputString += `
            <div class="task-item ${task.status}" data-id="${task.id}">
                <div class="task-card-header">
                    <h3>${task.title}</h3>
                    <span class="status-badge ${task.status}">${task.status}</span>
                </div>
                <p class="task-desc">${task.description}</p>
                <div class="task-meta">
                    Created: ${dateStr}
                </div>
                <div class="task-actions">
                    <button class="btn btn-sm btn-complete" onclick="toggleTaskStatus('${task.id}')">
                        ${task.status === 'pending' ? 'Complete' : 'Reopen'}
                    </button>
                    <button class="btn btn-sm btn-delete" onclick="deleteTaskRecord('${task.id}')">
                        Delete
                    </button>
                </div>
            </div>`;
    }

    taskListElement.innerHTML = outputString;
    updateStatistics(cnt, completed_cnt);
}

/**
 * Statistics Management
 * Keeps the header KPIs synchronized with the data state.
 */
function updateStatistics(total, completed) {
    totalTasksEl.innerText = total;
    completedTasksEl.innerText = completed;
}

/**
 * Fetch Tasks from API
 * Standard async operation to retrieve JSON data.
 */
async function fetchTasks() {
    try {
        // Messy variable name 'r' (INTENTIONAL ISSUE #2 continuation)
        const r = await fetch(API_BASE);
        const data = await r.json();
        renderTasks(data);
    } catch (err) {
        console.error('Critical Failure: Unable to fetch system tasks.', err);
        taskListElement.innerHTML = `<div class="error">Connectivity Error. API Unreachable.</div>`;
    }
}

/**
 * Add New Task
 * Collects form data and transmits it to the POST endpoint.
 */
addTaskForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const title = document.getElementById('task-title').value;
    const description = document.getElementById('task-desc').value;

    const payload = { title, description };

    try {
        const response = await fetch(API_BASE, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            addTaskForm.reset();
            fetchTasks(); // Refresh UI
        }
    } catch (err) {
        alert('Transmission Failed: Could not register the new task.');
    }
});

/**
 * Toggle Task Status
 * Executes a PATCH request to alternate task state.
 */
async function toggleTaskStatus(taskId) {
    try {
        const response = await fetch(`${API_BASE}/${taskId}`, {
            method: 'PATCH'
        });

        if (response.ok) {
            fetchTasks(); // Re-sync view
        }
    } catch (err) {
        console.error('State Update Fault:', err);
    }
}

/**
 * BUG DESCRIPTION (INTENTIONAL ISSUE #3: UI Laggard/Sync Failure)
 * This function deletes the record from the backend but FAILS to trigger fetchTasks()
 * on completion, meaning the user must manually refresh the page to see the change.
 */
async function deleteTaskRecord(taskId) {
    if (!confirm('Permanent Deletion: Are you certain you wish to proceed?')) return;

    try {
        const response = await fetch(`${API_BASE}/${taskId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            console.log(`Success: Record ${taskId} purged from server database.`);
            // NOTE: The UI update call (fetchTasks()) is INTENTIONALLY omitted here to simulate a bug.
            alert('Task deleted in database. Refresh the page to see changes!');
        }
    } catch (err) {
        console.error('Deletion Exception:', err);
    }
}
