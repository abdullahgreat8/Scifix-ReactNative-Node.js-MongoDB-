# SciFix

A comprehensive complaint management system for science exhibition facilities, built with React Native (Expo) and Node.js/Express.

## 📋 Overview

SciFix is a full-stack mobile application that enables efficient management of facility complaints and exhibits. It features real-time notifications, role-based access control, and a user-friendly interface for both administrators and workers.

## ✨ Features

### Core Functionality
- **Complaint Management**: Create, view, update, and delete facility complaints
- **Real-time Updates**: Socket.IO integration for instant complaint notifications
- **Exhibit Management**: Add and remove exhibit information
- **User Management**: Admin and worker role-based access control
- **Push Notifications**: Expo notifications for complaint updates
- **Image Upload**: Cloudinary integration for complaint images
- **Report Generation**: Generate detailed complaint reports
- **Floor Details**: Track complaints by floor/location

### User Roles
- **Admin**: Full system access, user management, report generation
- **Worker**: View and update assigned complaints

## 🏗️ Tech Stack

### Frontend
- **Framework**: React Native with Expo (~51.0.22)
- **Navigation**: React Navigation (Stack & Bottom Tabs)
- **UI Library**: React Native Paper, Material Core
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Notifications**: Expo Notifications
- **Image Handling**: Expo Image Picker & Manipulator

### Backend
- **Runtime**: Node.js with Express
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens) + bcrypt
- **Real-time**: Socket.IO
- **File Upload**: Multer + Cloudinary
- **Security**: Cookie Parser, CORS

## 📁 Project Structure

```
Scifix/
├── backend/
│   ├── server.js              # Server entry point
│   ├── app.js                 # Express app configuration
│   ├── io.js                  # Socket.IO setup
│   ├── config/
│   │   ├── database.js        # MongoDB connection
│   │   └── config.env         # Environment variables
│   ├── controllers/           # Business logic
│   │   ├── complain.js
│   │   ├── exhibits.js
│   │   ├── pushToken.js
│   │   └── user.js
│   ├── models/                # Mongoose schemas
│   │   ├── Complain.js
│   │   ├── exhibits.js
│   │   └── User.js
│   ├── routes/                # API routes
│   │   ├── complain.js
│   │   ├── exhibits.js
│   │   ├── pushToken.js
│   │   └── user.js
│   └── middlewares/
│       └── isAuthenticated.js # Auth middleware
└── frontend/
    ├── app/
    │   ├── _layout.tsx        # Root layout
    │   ├── index.jsx          # Entry screen
    │   ├── (tabs)/            # Tab navigation
    │   └── login/             # Login screen
    ├── components/            # React components
    │   ├── AddExhibit.jsx
    │   ├── Adduser.jsx
    │   ├── AllComplaints.jsx
    │   ├── ComplainScreen.jsx
    │   ├── ComplaintsContext.jsx
    │   ├── Dashboard.jsx
    │   ├── DeleteComplaints.jsx
    │   ├── FloorDetails.jsx
    │   ├── GenerateReport.jsx
    │   ├── HomePage.jsx
    │   ├── LoginPage.jsx
    │   ├── RemoveExhibit.jsx
    │   ├── Removeuser.jsx
    │   └── WorkerPage.jsx
    └── assets/                # Images and fonts
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- MongoDB instance
- Expo CLI
- Cloudinary account (for image uploads)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `config/config.env` file with the following variables:
```env
PORT=4000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

4. Start the server:
```bash
npm start
```

The backend will run on `http://localhost:4000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Update the API URL in your components to point to your backend server

4. Start the Expo development server:
```bash
npm start
```

5. Run on your device:
   - Scan QR code with Expo Go app (iOS/Android)
   - Press `a` for Android emulator
   - Press `i` for iOS simulator
   - Press `w` for web browser

## 📡 API Endpoints

### Authentication
- `POST /api/v1/register` - Register new user
- `POST /api/v1/login` - User login
- `GET /api/v1/logout` - User logout

### Complaints
- `POST /api/v1/complain/upload` - Create new complaint (with image)
- `GET /api/v1/complain/getAll` - Get all complaints
- `GET /api/v1/complain/getAllA` - Get all complaints (alternate)
- `GET /api/v1/complaints/recent` - Get recent complaints
- `PUT /api/v1/complain/update/:id` - Update complaint status
- `DELETE /api/v1/complain/:id` - Delete complaint

### Exhibits
- `POST /api/v1/exhibit/upload` - Add new exhibit
- `DELETE /api/v1/exhibit/:id` - Remove exhibit
- `GET /api/v1/exhibits` - Get all exhibit names

### Push Tokens
- `POST /api/v1/pushToken` - Save push notification token

## 🔐 Authentication

The app uses JWT-based authentication with HTTP-only cookies. Protected routes require valid JWT tokens passed via the `isAuthenticated` middleware.

## 📱 Mobile App Features

### Dashboard
- Overview of all active complaints
- Recent complaint notifications
- Quick access to key functions

### Complaint Screen
- Submit new complaints with images
- View complaint details
- Track complaint status

### Admin Features
- User management (add/remove users)
- Generate comprehensive reports
- Exhibit management
- Delete complaints

### Worker Features
- View assigned complaints
- Update complaint status
- Floor-wise complaint view

## 🔔 Real-time Notifications

- Socket.IO for instant updates when new complaints are created
- Expo push notifications for mobile alerts
- Real-time complaint status updates

## 🛠️ Development

### Run Tests
```bash
# Frontend
cd frontend
npm test

# Backend
cd backend
npm test
```

### Build for Production
```bash
# Frontend
cd frontend
eas build --platform android
eas build --platform ios
```

## 📄 License

ISC

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For support, please create an issue in the repository.

---

Built with ❤️ for efficient facility management
