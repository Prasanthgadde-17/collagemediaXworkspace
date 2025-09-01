# 🚀 Prof Path Pro - Professional Networking Platform

A modern, full-stack professional networking platform built with React, TypeScript, and Node.js.

## 📁 **New Project Structure**

```
prof-path-pro-new/
├── backend/                 # Backend Node.js/Express application
│   ├── src/                # Source code
│   │   ├── routes/         # API route handlers
│   │   ├── middleware/     # Express middleware
│   │   ├── models/         # Data models and schemas
│   │   ├── services/       # Business logic services
│   │   ├── data/           # Mock data (development)
│   │   └── config/         # Configuration files
│   ├── Dockerfile          # Docker configuration
│   ├── docker-compose.yml  # Multi-service deployment
│   ├── deploy.sh           # Production deployment script
│   └── package.json        # Backend dependencies
├── frontend/                # Frontend React application
│   ├── src/                # React source code
│   ├── public/             # Static assets
│   ├── package.json        # Frontend dependencies
│   ├── vite.config.ts      # Vite configuration
│   ├── tailwind.config.ts  # Tailwind CSS configuration
│   └── index.html          # HTML entry point
└── README.md               # This file
```

## 🚀 **Quick Start**

### **1. Start Backend Server**
```bash
cd backend
npm install
npm run dev
```
**Backend runs on:** `http://localhost:3001`

### **2. Start Frontend Application**
```bash
cd frontend
npm install
npm run dev
```
**Frontend runs on:** `http://localhost:8080`

## 🔧 **Development Commands**

### **Backend (backend folder)**
```bash
npm run dev      # Development with hot reload
npm run build    # Build for production
npm run start    # Start production server
npm run clean    # Clean build artifacts
```

### **Frontend (frontend folder)**
```bash
npm run dev      # Development server
npm run build    # Build for production
npm run preview  # Preview production build
```

## 🌐 **Access Points**

- **Frontend Application**: http://localhost:8080
- **Backend API**: http://localhost:8080/api/* (proxied)
- **Backend Direct**: http://localhost:3001/api/*
- **Health Check**: http://localhost:3001/api/health

## 📚 **Documentation**

- **Backend Details**: See `backend/README.md`
- **Production Deployment**: See `backend/PRODUCTION.md`
- **API Reference**: See `backend/README.md` for endpoints

## 🎯 **Features**

- ✅ **User Authentication** with JWT
- ✅ **Professional Profiles** with skills & experience
- ✅ **Job Listings** & applications
- ✅ **Social Feed** & networking
- ✅ **Real-time Messaging** via WebSocket
- ✅ **Advanced Search** across all content
- ✅ **Mobile Responsive** design
- ✅ **Dark Mode** support
- ✅ **Production Ready** deployment

---

**Built with ❤️ by the Prof Path Pro Team**

*Empowering professionals to connect, grow, and succeed in their careers.*
