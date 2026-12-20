# ToDoApp - Full-Stack Task Management Application

## Introduction

ToDoApp is a task management application developed using React, Node.js, Express, MongoDB, and Mongoose. It connects a frontend dashboard to a REST API backend to provide task management functionality.

## Features

- Display tasks retrieved from MongoDB.
- Create new tasks.
- Edit existing tasks.
- Mark tasks as completed or pending.
- Delete tasks.
- Filter tasks by completion status.
- Display loading and error messages.
- Responsive dashboard interface.

## Technologies Used

- Frontend: React and Vite
- Backend: Node.js and Express.js
- Database: MongoDB
- ODM: Mongoose
- API Testing: Postman
- Programming Languages: JavaScript and JSX

## Project Structure

```text
ToDoApp/
├── Server/
│   ├── config/
│   ├── Model/
│   ├── routes/
│   ├── index.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── Dashboard.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── screenshots/
├── README.md
├── .gitignore
└── api.http
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ToDoApp
```

### 2. Configure the backend

```bash
cd Server
npm install
```

Create a `.env` file based on `.env.example`.

Example local configuration:

```env
PORT=3000
MONGO_URL=mongodb://127.0.0.1:27017/tasksdb
```

Use your own MongoDB connection string.

### 3. Start the backend

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:3000
```

### 4. Start the frontend

Open another terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the local frontend URL displayed in the terminal.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/tasks | Retrieve all tasks |
| POST | /api/tasks | Create a task |
| GET | /api/tasks/:id | Retrieve one task |
| PUT | /api/tasks/:id | Update a task |
| PATCH | /api/tasks/:id | Partially update a task |
| DELETE | /api/tasks/:id | Delete a task |

### Task Fields

- `title`: Required task title.
- `description`: Optional task description.
- `isCompleted`: Boolean completion status.
- `dueDate`: Optional due date.
- `createdAt`: Automatically generated creation timestamp.
- `updatedAt`: Automatically updated timestamp.

## Frontend and Backend Integration

The React dashboard communicates with the Express REST API using HTTP requests. The backend processes task operations and stores the information in MongoDB. The frontend updates its displayed task list after successful server responses.

## Database Configuration

The application uses MongoDB. The database connection is configured through the `MONGO_URL` environment variable in the backend.

## Security Note

Environment variables and database credentials must not be committed to the public repository. The `.env.example` file contains configuration placeholders only.

## Conclusion

This project demonstrates frontend and backend integration, REST API communication, database persistence, and complete task CRUD functionality.