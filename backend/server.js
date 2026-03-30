// server.js
const http = require('http');
const dotenv = require('dotenv');
const path = require('path');
const express = require('express');

// Load environment variables first
dotenv.config();

const connectDB = require('./config/db');
const app = require('./app');
const { initSocket } = require('./socket/socket');

// Connect to Database
connectDB();

// Serve React build for deployment (if client build exists)
const clientBuildPath = path.join(__dirname, './client/build');
app.use(express.static(clientBuildPath));

// Use app.get(/.*/) instead of app.use('*') to fix PathError for Express 5
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(clientBuildPath, 'index.html'));
});

const PORT = process.env.PORT || 5000;

// Create HTTP server for Socket.io
const server = http.createServer(app);

// Initialize Socket.io
initSocket(server);

// Start server
server.listen(PORT, () => {
  console.log(
    `Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`
  );
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});