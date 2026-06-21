# CodeCraftHub

CodeCraftHub is a beginner-friendly Node.js and Express REST API for tracking learning courses. It stores course data in a local `courses.json` file instead of using a database, which makes it simple to run and easy to understand.

The API runs on:

```text
http://localhost:5000
```

## Features

- Create, read, update, and delete courses
- Store course data in `courses.json`
- Automatically create `courses.json` if it does not exist
- Auto-generate course IDs starting from `1`
- Add a `created_at` timestamp when a course is created
- Validate required course fields
- Validate `target_date` using `YYYY-MM-DD` format
- Allow only these status values:
  - `Not Started`
  - `In Progress`
  - `Completed`
- Return helpful error messages for validation errors, missing courses, missing routes, and file errors

## Project Structure

```text
codecrafthub/
├── app.js
├── courses.json
├── package.json
└── README.md
```

## Course Object

Each course has this structure:

```json
{
  "id": 1,
  "name": "Express Basics",
  "description": "Learn routing, middleware, and JSON APIs.",
  "target_date": "2026-08-30",
  "status": "Not Started",
  "created_at": "2026-06-21T13:32:16.965Z"
}
```

## Installation

Make sure Node.js is installed, then install the project dependencies:

```bash
npm install
```

This installs:

- `express` for the REST API server
- `nodemon` for development auto-restarts

## Run the Application

Start the server:

```bash
npm start
```

Start the server in development mode with auto-restart:

```bash
npm run dev
```

After starting, open this URL to confirm the API is running:

```text
http://localhost:5000
```

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/courses` | Add a new course |
| `GET` | `/api/courses` | Get all courses |
| `GET` | `/api/courses/:id` | Get a specific course |
| `PUT` | `/api/courses/:id` | Update a course |
| `DELETE` | `/api/courses/:id` | Delete a course |

## API Examples

### Add a New Course

```bash
curl -X POST http://localhost:5000/api/courses \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Express Basics",
    "description": "Learn routing, middleware, and JSON APIs.",
    "target_date": "2026-08-30",
    "status": "Not Started"
  }'
```

Example response:

```json
{
  "id": 1,
  "name": "Express Basics",
  "description": "Learn routing, middleware, and JSON APIs.",
  "target_date": "2026-08-30",
  "status": "Not Started",
  "created_at": "2026-06-21T13:32:16.965Z"
}
```

### Get All Courses

```bash
curl http://localhost:5000/api/courses
```

Example response:

```json
[
  {
    "id": 1,
    "name": "Express Basics",
    "description": "Learn routing, middleware, and JSON APIs.",
    "target_date": "2026-08-30",
    "status": "Not Started",
    "created_at": "2026-06-21T13:32:16.965Z"
  }
]
```

### Get a Specific Course

```bash
curl http://localhost:5000/api/courses/1
```

Example response:

```json
{
  "id": 1,
  "name": "Express Basics",
  "description": "Learn routing, middleware, and JSON APIs.",
  "target_date": "2026-08-30",
  "status": "Not Started",
  "created_at": "2026-06-21T13:32:16.965Z"
}
```

### Update a Course

```bash
curl -X PUT http://localhost:5000/api/courses/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Express API Basics",
    "description": "Learn CRUD routes, middleware, and JSON file storage.",
    "target_date": "2026-09-15",
    "status": "In Progress"
  }'
```

Example response:

```json
{
  "id": 1,
  "name": "Express API Basics",
  "description": "Learn CRUD routes, middleware, and JSON file storage.",
  "target_date": "2026-09-15",
  "status": "In Progress",
  "created_at": "2026-06-21T13:32:16.965Z"
}
```

### Delete a Course

```bash
curl -X DELETE http://localhost:5000/api/courses/1
```

Example response:

```json
{
  "message": "Course deleted successfully.",
  "course": {
    "id": 1,
    "name": "Express API Basics",
    "description": "Learn CRUD routes, middleware, and JSON file storage.",
    "target_date": "2026-09-15",
    "status": "In Progress",
    "created_at": "2026-06-21T13:32:16.965Z"
  }
}
```

## Error Examples

### Missing Required Fields

```bash
curl -X POST http://localhost:5000/api/courses \
  -H "Content-Type: application/json" \
  -d '{}'
```

Example response:

```json
{
  "errors": [
    "name is required.",
    "description is required.",
    "target_date is required and must use YYYY-MM-DD format.",
    "status is required and must be one of: Not Started, In Progress, Completed."
  ]
}
```

### Course Not Found

```bash
curl http://localhost:5000/api/courses/999
```

Example response:

```json
{
  "error": "Course not found."
}
```

### Invalid Status

```bash
curl -X POST http://localhost:5000/api/courses \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Node.js Basics",
    "description": "Learn Node.js fundamentals.",
    "target_date": "2026-08-30",
    "status": "Paused"
  }'
```

Example response:

```json
{
  "errors": [
    "status is required and must be one of: Not Started, In Progress, Completed."
  ]
}
```

## Troubleshooting

### `npm start` does not work

Run `npm install` first to install dependencies.

```bash
npm install
```

### `nodemon: command not found`

Install dependencies with `npm install`, then run:

```bash
npm run dev
```

### Port 5000 is already in use

Stop the other process using port `5000`, then run the app again:

```bash
npm start
```

### `courses.json` is missing

Start the app normally. The server creates `courses.json` automatically with an empty array:

```json
[]
```

### Invalid JSON in `courses.json`

If the file was edited manually and the API returns a server error, reset `courses.json` to:

```json
[]
```

### Requests return `Route not found`

Check that the URL starts with `/api/courses`. For example:

```text
http://localhost:5000/api/courses
```
