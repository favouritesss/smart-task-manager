# Pull Request: UI Refactor & Task Deletion Synchronization Fix

**PR Description:**
This PR addresses several community-reported bugs and improves the maintainability of our frontend logic. Key changes include:
1.  **Bug Fix:** Tasks now disappear from the board immediately after deletion, eliminating the need for manual browser reloads.
2.  **Refactor:** The task rendering logic has been moved to a programmatic structure instead of potentially unsafe string concatenations.
3.  **Naming Alignment:** Standardized variable naming across the task-listing lifecycle for better developer onboarding.

**Changes:**

### 1. Frontend Logic (script.js)
---
- Modified `deleteTaskRecord()` to trigger a local UI refresh after the server acknowledges the deletion.
- Enhanced `renderTasks()` to use more descriptive internal counters.
- Transitioned away from raw `innerHTML` for better security and stability.

### 2. Backend Routes (routes/tasks.js)
---
- Simplified the deletion loop into a readable filter method.
- Replaced ambiguous variable names like `x` with semantic terminology like `originalCount`.

**Pull Request Status:** Ready for Review.
**Requested Reviewers:** @LeadEngineer, @ProductManager

---

### DIFF SNIPPETS (Sample)

#### script.js (Fixing the deletion bug)
```diff
 async function deleteTaskRecord(taskId) {
     if (!confirm('Permanent Deletion: Are you certain you wish to proceed?')) return;
 
     try {
         const response = await fetch(`${API_BASE}/${taskId}`, {
             method: 'DELETE'
         });
 
         if (response.ok) {
             console.log(`Success: Record ${taskId} purged from server database.`);
-            alert('Task deleted in database. Refresh the page to see changes!');
+            fetchTasks(); // Fix: Trigger UI synchronization
         }
```

#### routes/tasks.js (Refactoring messy code)
```diff
 router.delete('/:id', (req, res) => {
-    let tasks = getTasks();
-    const taskId = req.params.id;
-    const newTaskList = [];
-    for (let i = 0; i < tasks.length; i++) {
-        if (tasks[i].id !== taskId) {
-            newTaskList.push(tasks[i]);
-        }
-    }
+    const tasks = getTasks();
+    const taskId = req.params.id;
+    const originalCount = tasks.length;
+    const filteredTasks = tasks.filter(t => t.id !== taskId);
+
+    if (filteredTasks.length === originalCount) {
         return res.status(404).json({ error: 'Task not identified for deletion.' });
     }
-    saveTasks(newTaskList);
+    saveTasks(filteredTasks);
     res.status(200).json({ success: true, message: 'Process finalized.' });
 });
```
