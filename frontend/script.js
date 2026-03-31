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
 * REFACTORED TASK RENDERING
 * Optimized to use fragment-based rendering and descriptive naming.
 */
function renderTasks(tasks) {
    taskListElement.innerHTML = '';
    
    let totalCount = tasks.length;
    let completedCount = 0;

    if (totalCount === 0) {
        taskListElement.innerHTML = `<div class="empty-state">No active objectives. Time to plan!</div>`;
        updateStatistics(0, 0);
        return;
    }

    const fragment = document.createDocumentFragment();

    tasks.forEach(task => {
        if (task.status === 'completed') completedCount++;

        const dateStr = new Date(task.created_date).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });

        const taskEl = document.createElement('div');
        taskEl.className = `task-item ${task.status}`;
        taskEl.setAttribute('data-id', task.id);
        
        taskEl.innerHTML = `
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
            </div>`;
        
        fragment.appendChild(taskEl);
    });

    taskListElement.appendChild(fragment);
    updateStatistics(totalCount, completedCount);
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
        const response = await fetch(API_BASE);
        const data = await response.json();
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
 * FIXED DELETION LOGIC
 * Now properly triggers a UI refresh after successful backend deletion.
 */
async function deleteTaskRecord(taskId) {
    if (!confirm('Permanent Deletion: Are you certain you wish to proceed?')) return;

    try {
        const response = await fetch(`${API_BASE}/${taskId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            console.log(`Success: Record ${taskId} purged from server database.`);
            fetchTasks(); // FIX: Trigger UI synchronization
        }
    } catch (err) {
        console.error('Deletion Exception:', err);
    }
}
