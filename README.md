# ToDoApp: Collaborative To-Do List REST API

A server-side REST API for creating, retrieving, updating, filtering, and deleting task records. Built with Node.js, Express, MongoDB, and Mongoose.

## Features
- Persistent MongoDB storage with automatic ObjectId and timestamps.
- Task title required, trimmed, and limited to 100 characters.
- Optional description and due date; `isCompleted` defaults to `false`.
- Five REST operations: POST, GET all, GET by ID, PUT/PATCH, and DELETE.
- Completed-task filtering using `?completed=true` or `?completed=false`.
- Request validation, malformed JSON handling, 400/404 responses, and a global 500 handler.
- Postman collection and `api.http` sample requests.

## Project structure
```text
ToDoApp/
├── server/
│   ├── config/database.js
│   ├── models/Task.js
│   ├── controllers/taskController.js
│   ├── routes/taskRoutes.js
│   ├── middleware/asyncHandler.js
│   ├── middleware/errorMiddleware.js
│   ├── server.js
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
├── postman/ToDoApp.postman_collection.json
├── api.http
└── README.md
```

## Requirements
Install Node.js (LTS), npm, and MongoDB Community Server with MongoDB Compass, or create a MongoDB Atlas cluster. Confirm `node -v` and `npm -v` work in the terminal.

## Setup
1. Open a terminal in the `server` folder.
2. Install dependencies: `npm install`.
3. Copy `.env.example` to `.env`.
   - Windows PowerShell: `Copy-Item .env.example .env`
   - macOS/Linux: `cp .env.example .env`
4. Edit `.env` with your database connection string. For local MongoDB use `MONGO_URL=mongodb://127.0.0.1:27017/taskdb`. For Atlas, paste your own connection string and make sure the database path ends in `/taskdb` (preserve any required query options).
5. Start MongoDB locally if using the local option. The `taskdb` database and `tasks` collection are created automatically when the first task is inserted.
6. Start development server: `npm run dev`. For normal start use `npm start`.
7. Visit `http://localhost:5001/health`. Expected JSON: `{ "status": "ok", "message": "ToDoApp API is running" }`.

## Environment variables
`PORT` chooses the server port (default 5001). `MONGO_URL` is the MongoDB connection URI. `NODE_ENV` identifies the environment. Never upload `.env`; it is ignored by Git. Only commit `.env.example` with placeholder/local-safe values.

## API endpoints
| Method | Endpoint | Purpose | Success |
|---|---|---|---|
| POST | `/api/tasks` | Create a task | 201 Created |
| GET | `/api/tasks` | Retrieve all tasks | 200 OK |
| GET | `/api/tasks?completed=true` | Filter completed tasks | 200 OK |
| GET | `/api/tasks/:id` | Retrieve one task | 200 OK |
| PUT / PATCH | `/api/tasks/:id` | Update supported task fields | 200 OK |
| DELETE | `/api/tasks/:id` | Delete one task | 204 No Content |

Invalid input returns 400, a valid but missing task returns 404, and unexpected server/database failures return a generic 500 response. Invalid ObjectId values return 400.

## Test with Postman
Import `postman/ToDoApp.postman_collection.json` into Postman. Run Create first, copy the returned `_id`, then use it in the ID-based requests. The collection includes all five required operations and a completed-task filter. `api.http` provides equivalent requests for the VS Code REST Client extension.

## Task document
`_id` (MongoDB ObjectId), `title` (required string, trimmed, maximum 100 characters), `description` (optional string), `isCompleted` (Boolean, default false), `dueDate` (optional Date), and automatic `createdAt`/`updatedAt` timestamps.

## Notes
This is an educational API implementation. It does not include user authentication, authorization, rate limiting, automated test coverage, deployment, or multi-user ownership. Do not describe it as production-secure until those controls are implemented and reviewed.
