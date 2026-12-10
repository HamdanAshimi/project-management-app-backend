# Project Management App — Backend

The backend API for a full-stack Project Management Application built with **Node.js, Express.js, MongoDB, and Mongoose**.

It provides authentication, project management, task management, account management, and dashboard data services for the React frontend.

## Features

### Authentication and Authorization

- User registration.
- User login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected API routes.
- Authenticated user information retrieval.
- Authentication middleware for verifying user tokens.

### Project Management

- Create projects.
- Retrieve all projects belonging to an authenticated user.
- Retrieve individual project details.
- Update project information.
- Delete projects.
- Associate projects with their owners.
- Restrict access to unauthorized project resources.

### Task Management

- Create tasks within projects.
- Retrieve all tasks belonging to a project.
- Retrieve individual tasks.
- Update task descriptions.
- Update task completion status.
- Delete tasks.
- Associate tasks with their projects and owners.
- Verify project ownership before performing task operations.

### Dashboard

- Retrieve project statistics.
- Retrieve task statistics.
- Calculate overall task completion progress.
- Retrieve recently created projects.

### Account Management

- Account deactivation.
- Password verification before deactivation.
- Account reactivation during a subsequent successful login.
- Permanent account deletion.
- Password verification before deletion.
- Confirmation requirement before permanent deletion.
- Removal of associated projects and tasks during account deletion.

### Backend Infrastructure

- Express server configuration.
- MongoDB database connection.
- Environment variable configuration.
- Centralized authentication middleware.
- Error handling middleware.
- CORS configuration.
- HTTP request logging.

## Technologies Used

| Technology     | Purpose                          |
| -------------- | -------------------------------- |
| Node.js        | JavaScript runtime               |
| Express.js 5   | Backend framework                |
| MongoDB        | NoSQL database                   |
| Mongoose       | MongoDB object modeling          |
| JSON Web Token | Authentication and authorization |
| bcrypt         | Password hashing                 |
| dotenv         | Environment variable management  |
| CORS           | Cross-origin resource sharing    |
| Morgan         | HTTP request logging             |
| Nodemon        | Development server monitoring    |

## Project Structure

```text id="v3d1ts"
backend/
├── src/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── projectController.js
│   │   └── taskController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Project.js
│   │   └── Task.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── projectRoutes.js
│   │   └── taskRoutes.js
│   │
│   ├── app.js
│   └── server.js
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- npm
- [MongoDB](https://www.mongodb.com/) or a MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
```

### 2. Navigate to the Backend Directory

```bash
cd project-management-app/backend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the backend root directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
NODE_ENV=development
```

| Variable     | Description                           |
| ------------ | ------------------------------------- |
| `PORT`       | Port on which the Express server runs |
| `MONGO_URI`  | MongoDB connection string             |
| `JWT_SECRET` | Secret used to sign and verify JWTs   |
| `NODE_ENV`   | Application environment               |

Never commit your `.env` file or expose your database credentials and JWT secret.

### 5. Start the Development Server

```bash
npm run dev
```

Nodemon automatically restarts the server when changes are detected.

### 6. Start the Production Server

```bash
npm start
```

By default, the backend runs at:

```text
http://localhost:5000
```

## Available Scripts

| Command       | Description                                 |
| ------------- | ------------------------------------------- |
| `npm run dev` | Starts the development server using Nodemon |
| `npm start`   | Starts the production server using Node.js  |

## API Documentation

All API endpoints use the `/api` prefix.

Protected endpoints require a valid JWT in the Authorization header.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Authentication Routes

| Method | Endpoint                   | Description                             | Access    |
| ------ | -------------------------- | --------------------------------------- | --------- |
| POST   | `/api/auth/signup`         | Register a new user                     | Public    |
| POST   | `/api/auth/login`          | Authenticate a user                     | Public    |
| GET    | `/api/auth/me`             | Retrieve authenticated user information | Protected |
| PATCH  | `/api/auth/deactivate`     | Deactivate an account                   | Protected |
| DELETE | `/api/auth/delete-account` | Permanently delete an account           | Protected |

### Project Routes

| Method | Endpoint                   | Description                   | Access    |
| ------ | -------------------------- | ----------------------------- | --------- |
| GET    | `/api/projects`            | Retrieve user's projects      | Protected |
| POST   | `/api/projects`            | Create a project              | Protected |
| GET    | `/api/projects/overview`   | Retrieve dashboard statistics | Protected |
| GET    | `/api/projects/:projectId` | Retrieve a project            | Protected |
| PUT    | `/api/projects/:projectId` | Update a project              | Protected |
| DELETE | `/api/projects/:projectId` | Delete a project              | Protected |

### Task Routes

| Method | Endpoint                                 | Description                     | Access    |
| ------ | ---------------------------------------- | ------------------------------- | --------- |
| POST   | `/api/projects/:projectId/tasks`         | Create a task                   | Protected |
| GET    | `/api/projects/:projectId/tasks`         | Retrieve all tasks in a project | Protected |
| GET    | `/api/projects/:projectId/tasks/:taskId` | Retrieve a single task          | Protected |
| PUT    | `/api/projects/:projectId/tasks/:taskId` | Update a task                   | Protected |
| DELETE | `/api/projects/:projectId/tasks/:taskId` | Delete a task                   | Protected |

## Task API Request Examples

### Create a Task

**POST** `/api/projects/:projectId/tasks`

Request body:

```json
{
  "text": "Complete the dashboard design"
}
```

### Update a Task

**PUT** `/api/projects/:projectId/tasks/:taskId`

Request body:

```json
{
  "text": "Complete the dashboard design",
  "completed": true
}
```

Both fields are optional during updates, but at least one valid field must be provided.

## Database Models

The application uses Mongoose models to organize MongoDB documents.

### User Model

Stores user account information.

Main fields include:

- `fullName`
- `email`
- `password`
- `isDeactivated`
- `createdAt`
- `updatedAt`

### Project Model

Stores project information and associates projects with their owners.

Main fields include:

- `title`
- `description`
- `user`
- `createdAt`
- `updatedAt`

### Task Model

Stores tasks and their relationships with projects and users.

Main fields include:

- `text`
- `project`
- `user`
- `completed`
- `createdAt`
- `updatedAt`

## Authentication and Security

The application uses JSON Web Tokens to authenticate users and protect private API endpoints.

The authentication process works as follows:

1. A user registers or logs in.
2. The backend validates the supplied credentials.
3. Passwords are hashed using bcrypt before storage.
4. A JWT is generated after successful authentication.
5. The frontend includes the token in protected API requests.
6. Authentication middleware verifies the token.
7. The authenticated user is granted access to authorized resources.

Project and task operations also verify resource ownership to prevent users from accessing other users' data.

## Error Handling

The backend uses controller-level error handling and middleware to manage API errors.

Responses include appropriate HTTP status codes and descriptive messages to help the frontend handle failed
