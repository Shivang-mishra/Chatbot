# Shivang AI — Full-Stack AI Chatbot

A full-stack AI chatbot built with React and Node.js. The application connects to Google's Gemini API and stores conversation data in MongoDB so users can continue conversations with contextual history.

<p align="left">
  <a href="https://chatbot-mocha-six-11.vercel.app/"><strong>Live Demo</strong></a>
  ·
  <a href="https://github.com/Shivang-mishra/Chatbot"><strong>Source Code</strong></a>
</p>

## Overview

Shivang AI is organized as a decoupled frontend and backend application:

- **Frontend:** React SPA built with Vite and deployed on Vercel.
- **Backend:** Node.js and Express API deployed on Render.
- **Database:** MongoDB Atlas for persistent application data.
- **AI:** Gemini API for conversational responses.

## Key Features

- AI-powered chat using the Gemini API.
- Persistent conversations and contextual chat history.
- User authentication with JWT.
- Role-based access control.
- Google Search Grounding for queries that benefit from current web context.
- Separate frontend and backend deployments.
- Environment-based configuration for API endpoints and secrets.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| AI | Google Gemini API |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Middleware / Utilities | CORS, cookie-parser, express-rate-limit, dotenv |
| Deployment | Vercel, Render |

## Project Structure

```text
Chatbot/
├── frontend/       # React + Vite client
├── backend/        # Express API, routes, models and services
├── docs/           # Project documentation
└── README.md
```

## Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/Shivang-mishra/Chatbot.git
cd Chatbot
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a local `.env` file using `.env.example` as a reference. Configure your own Gemini API key, MongoDB connection string, JWT secret and other required values.

Start the backend:

```bash
npm start
```

### 3. Configure and run the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Configure the frontend API URL using the `VITE_API_URL` environment variable. For production, set deployment secrets and environment variables in the hosting providers.

> Never commit real API keys, passwords, database connection strings, JWT secrets or production credentials. Use local environment files and keep them out of version control.

## Deployment

| Component | Hosting |
|---|---|
| Frontend | [Vercel](https://chatbot-mocha-six-11.vercel.app/) |
| Backend API | [Render](https://chatbot-f3rk.onrender.com) |
| Database | MongoDB Atlas |

## What This Project Demonstrates

- Building and structuring a full-stack React and Express application.
- Integrating a third-party generative AI API.
- Designing authenticated API workflows.
- Persisting conversation and user data with MongoDB.
- Separating frontend and backend deployment configurations.

---

**Developed by Shivang Mishra**
