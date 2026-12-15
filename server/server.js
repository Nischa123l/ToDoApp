require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const taskRoutes = require('./routes/taskRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10kb' }));
app.get('/health', (req, res) => res.status(200).json({ status: 'ok', message: 'ToDoApp API is running' }));
app.use('/api/tasks', taskRoutes);
app.use(notFound);
app.use(errorHandler); // Keep error middleware after all routes.

const PORT = process.env.PORT || 5001;
connectDB()
  .then(() => app.listen(PORT, () => console.log(`Server listening at http://localhost:${PORT}`)))
  .catch((error) => { console.error('Server startup failed:', error.message); process.exit(1); });

module.exports = app;
