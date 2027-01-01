const path = require('path');

// Load environment variables
require('dotenv').config({
  path: path.resolve(__dirname, '.env')
});


const express = require('express');
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json())

// --- Server Health Check ---
app.get('/test', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server started successfully'
  });
});

// --- Teaching Logs Router ---
const teachingLogRouter = require('./routes/logRoutes');
app.use('/logs', teachingLogRouter);

// --- Start Server ---
app.listen(PORT, () => {
  console.log(`Server is running on port: ${PORT}`);
});
