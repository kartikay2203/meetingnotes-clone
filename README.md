# Fireflies.ai Clone

This project is a simplified clone of Fireflies.ai built using **Next.js** for the frontend and **FastAPI** for the backend. It allows users to view meeting details, transcripts, summaries, key discussion points, and action items through a clean and responsive interface.

## Live Demo

**Frontend:**  
https://meetingnotes-clone-three.vercel.app

**Backend:**  
https://meetingnotes-clone.onrender.com/docs#/

**API Documentation:**  
https://meetingnotes-clone.onrender.com/docs

---

## Tech Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS

### Backend
- FastAPI
- SQLAlchemy
- Pydantic

### Database
- SQLite

### Deployment
- Vercel
- Render

---

## Features

- View all meetings from the dashboard
- Open a meeting to see its transcript
- View AI-generated summary, key topics, and action items
- REST APIs for meeting management
- Interactive API documentation using Swagger
- Responsive user interface

---

## Project Structure

```
meetingnotes-clone/
├── frontend/
└── backend/
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/meetings` | Fetch all meetings |
| POST | `/api/meetings` | Create a new meeting |
| GET | `/api/meetings/{id}` | Fetch a meeting by ID |
| PUT | `/api/meetings/{id}` | Update a meeting |
| DELETE | `/api/meetings/{id}` | Delete a meeting |

---

## Running the Project Locally

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The backend will be available at:

```
http://localhost:8000
```

Swagger documentation:

```
http://localhost:8000/docs
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend will run at:

```
http://localhost:3000
```

---

## Environment Variable

Create a `.env.local` file inside the `frontend` folder:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

For the deployed application:

```env
NEXT_PUBLIC_API_URL=https://meetingnotes-clone.onrender.com
```

---

## Notes

- Backend is built with FastAPI and uses SQLite for data storage.
- Frontend communicates with the backend using REST APIs.
- API documentation is available through Swagger at `/docs`.
