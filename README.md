# Rexora Media - Local Development Project

A clean, minimal admin dashboard for managing media content built with **FastAPI** (backend) and **React** (frontend).

## 🎯 Project Overview

Rexora Media is a content management system designed specifically for local development with:
- **Instant admin login** (no delays, no hanging)
- Clean, minimal UI design
- In-memory data storage (no database required)
- Simple JWT authentication without bcrypt
- Media portfolio management
- Client reviews management
- Site content editing
- Contact form submissions

## ⚠️ Important Notes

This project is built **EXCLUSIVELY FOR LOCAL DEVELOPMENT**:
- ❌ No deployment platforms (Render, Vercel, etc.)
- ❌ No MongoDB or external databases
- ❌ No cold-start logic or retry mechanisms
- ❌ No production optimization
- ✅ Simple, reliable, instant local experience

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- yarn package manager

### Backend Setup

1. Navigate to backend directory:
```bash
cd /app/backend
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Start the backend server:
```bash
uvicorn server:app --reload --host 0.0.0.0 --port 8001
```

Backend will be available at: `http://localhost:8001`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd /app/frontend
```

2. Install dependencies:
```bash
yarn install
```

3. Start the frontend:
```bash
yarn start
```

Frontend will be available at: `http://localhost:3000`

## 🔐 Admin Credentials

**Email:** adityakittad23@gmail.com  
**Password:** Sneha@1054

These credentials are set in `/app/backend/.env`

## 📁 Project Structure

```
/app/
├── backend/
│   ├── server.py           # FastAPI application with all endpoints
│   ├── .env                # Environment variables (admin creds, JWT secret)
│   └── requirements.txt    # Python dependencies
│
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Home.js              # Public home page with portfolio
    │   │   ├── AdminLogin.js        # Admin login page
    │   │   └── AdminDashboard.js    # Admin content management
    │   ├── App.js           # Main React component with routing
    │   └── App.css          # All styles (clean, minimal design)
    ├── package.json         # Node dependencies
    └── .env                 # Frontend environment variables
```

## 🎨 Features

### Public Pages
- **Home Page** (`/`)
  - Hero section with brand intro
  - Media portfolio grid
  - Client reviews section
  - Contact form

### Admin Features
- **Admin Login** (`/admin-login`)
  - Simple email/password authentication
  - Instant redirect to dashboard on success
  - Error handling for invalid credentials

- **Admin Dashboard** (`/admin`)
  - **Projects Tab**: Add, edit, delete media projects (images/videos)
  - **Reviews Tab**: Manage client reviews and ratings
  - **Site Content Tab**: Edit hero title, subtitle, and about text
  - **Contact Submissions Tab**: View all contact form submissions

## 🔧 API Endpoints

### Public Endpoints
- `GET /api/health` - Health check
- `GET /api/projects` - Get all projects
- `GET /api/reviews` - Get all reviews
- `GET /api/site-content` - Get site content
- `POST /api/contact` - Submit contact form

### Admin Endpoints (require authentication)
- `POST /api/admin/login` - Admin login
- `GET /api/admin/verify` - Verify JWT token
- `POST /api/projects` - Create project
- `PUT /api/projects/{id}` - Update project
- `DELETE /api/projects/{id}` - Delete project
- `POST /api/reviews` - Create review
- `PUT /api/reviews/{id}` - Update review
- `DELETE /api/reviews/{id}` - Delete review
- `PUT /api/site-content` - Update site content
- `GET /api/contact` - Get contact submissions

## 🔒 Authentication Flow

The authentication is designed for **instant, reliable login**:

1. User enters credentials at `/admin-login`
2. Frontend calls `POST /api/admin/login`
3. Backend validates credentials (direct comparison, no hashing)
4. Backend returns JWT token
5. Frontend saves token to localStorage
6. Frontend **immediately redirects** to `/admin`
7. Admin page renders first
8. **Then** calls `GET /api/admin/verify` to check token
9. If invalid → redirect to login
10. If valid → stay on admin page

**Key Point**: No route guards, no blocking. Page renders first, auth check happens after.

## 💾 Data Storage

All data is stored **in-memory** using Python dictionaries:
- Projects list
- Reviews list
- Site content object
- Contact submissions list

**Note**: Data will be lost when the backend restarts. This is intentional for local development simplicity.

## 🎨 Design Philosophy

- **Minimal & Clean**: No heavy animations, fast and distraction-free
- **Functional First**: Focus on content management, not fancy features
- **Reliable**: Instant login, no delays, no hanging states
- **Simple Code**: Easy to understand and modify

## 📝 Environment Variables

### Backend (`.env`)
```
ADMIN_EMAIL=adityakittad23@gmail.com
ADMIN_PASSWORD=Sneha@1054
JWT_SECRET=rexora_local_secret
CORS_ORIGINS=http://localhost:3000
```

### Frontend (`.env`)
```
REACT_APP_BACKEND_URL=http://localhost:8001
```

## ✅ Testing

### Manual Testing Checklist

**Backend:**
- [ ] Health check: `curl http://localhost:8001/api/health`
- [ ] Login with correct credentials
- [ ] Login with wrong credentials (should fail)
- [ ] Create/update/delete projects
- [ ] Create/update/delete reviews
- [ ] Update site content
- [ ] Submit contact form

**Frontend:**
- [ ] Home page loads correctly
- [ ] Contact form submits successfully
- [ ] Admin login with correct credentials
- [ ] Admin login with wrong credentials (shows error)
- [ ] Admin page opens immediately after login
- [ ] All 4 admin tabs work
- [ ] CRUD operations work in admin panel
- [ ] Logout works

## 🚨 Troubleshooting

### Backend won't start
```bash
# Check if port 8001 is already in use
lsof -i :8001
# Kill the process if needed
kill -9 <PID>
```

### Frontend won't start
```bash
# Check if port 3000 is already in use
lsof -i :3000
# Kill the process if needed
kill -9 <PID>
```

### CORS errors
Ensure backend `.env` has correct CORS_ORIGINS:
```
CORS_ORIGINS=http://localhost:3000
```

### Login not working
1. Check backend is running: `curl http://localhost:8001/api/health`
2. Check credentials in `/app/backend/.env`
3. Check browser console for errors
4. Clear localStorage and try again

## 📦 Dependencies

### Backend
- fastapi - Web framework
- uvicorn - ASGI server
- pyjwt - JWT token handling
- python-dotenv - Environment variables
- pydantic - Data validation

### Frontend
- react - UI library
- react-router-dom - Routing
- axios - HTTP client

## 🎯 Next Steps

This is a fully functional local development application. Potential improvements:
- Add persistent storage (SQLite, PostgreSQL)
- Add image upload functionality
- Add pagination for projects and reviews
- Add search/filter functionality
- Add user roles (editor, viewer)
- Add export functionality for contact submissions

## 📄 License

This is a local development project. All rights reserved.

---

**Built for reliable local development - no production headaches, just clean code that works.**
