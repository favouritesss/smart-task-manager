const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const taskRoutes = require('./routes/tasks');

// Create Express Application Container
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware for parsing JSON and URL-encoded bodies for incoming POST/PUT/PATCH requests
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

/**
 * Static File Serving
 * Automatically serves all assets from the 'frontend' directory (HTML, CSS, JS).
 * Ensures the 'index.html' file is delivered by default to the browser root.
 */
app.use(express.static(path.join(__dirname, '../frontend')));

/**
 * Tasks API Integration
 * All API-driven operations are routed to the logic encapsulated within taskRoutes.
 * Base path: /api/tasks
 */
app.use('/api/tasks', taskRoutes);

// Catch-all route to serve the SPA (if any) or basic error handling for undefined endpoints
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend', 'index.html'));
});

// Activate the server and start listening for inbound traffic
app.listen(PORT, () => {
    console.log(`SmartTask Manager Backend: Server operational on http://localhost:${PORT}`);
    console.log('--- Ready for productivity. ---');
});
