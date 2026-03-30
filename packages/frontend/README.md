# ZipParts Frontend

React frontend application for the ZipParts Parts Finder Portal.

## 🚀 Quick Start

### Install Dependencies

```bash
npm install
```

### Development

```bash
npm run dev
```

Application will run on `http://localhost:5173`

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## 📁 Project Structure

```
src/
├── components/
│   ├── common/          # Reusable UI components
│   ├── layout/          # Layout components (Navbar, Sidebar)
│   ├── forms/           # Form components
│   └── features/        # Feature-specific components
├── pages/               # Page components
├── hooks/               # Custom React hooks
├── services/            # API service layer
├── store/               # State management (Zustand)
├── utils/               # Utility functions
├── types/               # TypeScript types
└── contexts/            # React contexts
```

## 🎨 Features

- ✅ React 18 with TypeScript
- ✅ Vite for fast development
- ✅ TailwindCSS for styling
- ✅ React Router for navigation
- ✅ React Query for data fetching
- ✅ Zustand for state management
- ✅ React Hook Form for forms
- ✅ Zod for validation
- ✅ Protected routes
- ✅ JWT authentication
- ✅ Responsive design

## 📱 Pages

- Landing Page
- Login/Register
- Dashboard
- Parts Requests
- Supplier Responses
- Chat
- Notifications
- Profile
- Billing

## 🔧 Configuration

Set environment variables in `.env`:

```
VITE_API_URL=http://localhost:3000/api/v1
```

## 📚 Documentation

See main project README for architecture and API documentation.
