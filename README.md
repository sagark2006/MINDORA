# MINDORA

**A student networking and collaboration platform built using the MERN stack.**

MINDORA helps students connect with other students, discover potential collaborators, and communicate for projects, hackathons, and learning opportunities.

## Features

- Student registration and login with JWT authentication.
- Student profiles with skills, interests, bio, and profile pictures.
- Institution-based student information.
- Discover and search students.
- Send, receive, accept, reject, and remove connection requests.
- Real-time one-to-one messaging using Socket.IO.
- MongoDB database integration.
- Cloudinary profile picture storage.
- Protected API routes and request validation.

## Tech Stack

**Backend:** Node.js, Express.js

**Database:** MongoDB Atlas, Mongoose

**Authentication:** JWT, bcryptjs

**Real-time communication:** Socket.IO

**Image storage:** Cloudinary

**Security and validation:** Helmet, CORS, express-rate-limit, express-validator

## Backend Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd MINDORA/backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file using `.env.example` as a reference and add your own credentials.

### 4. Run the development server

```bash
npm run dev
```

The backend runs on port 5000 by default.

## API Modules

| Module | Main functionality |
|---|---|
| Authentication | Register, login, profile |
| Students | Student discovery and profiles |
| Connections | Connection request management |
| Chat | Conversations and message retrieval |
| Socket.IO | Real-time messaging and presence |

## Security

# MINDORA

A student networking and collaboration platform built
using the MERN stack.

## Features

- Student registration and authentication
- Student profiles
- Profile picture uploads
- Student discovery
- Connection requests
- One-to-one real-time messaging
- Online/offline status

## Technology Stack

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- Socket.IO
- Cloudinary

### Frontend
- To be documented with the frontend implementation

## Project Structure

MINDORA/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── socket/
│   └── server.js
└── README.md

## Local Setup

1. Clone the repository.
2. Install backend dependencies.
3. Configure backend environment variables.
4. Start the backend.

```bash
cd backend
npm install
npm run dev
```

## Environment Variables

See backend/.env.example.

## API Base URL

http://localhost:5000

## License

MIT
