# Salon Appointment & Service Management System

A comprehensive full-stack web application for managing salon appointments, services, and customer bookings. Built with React.js, Node.js, Express, and MongoDB.

## 🚀 Features

### Customer Features
- **Browse Services**: View salon services with images, descriptions, pricing, and duration
- **Book Appointments**: Easy-to-use booking system with available time slots
- **View Offers**: See day-wise and service-specific discounts
- **Manage Bookings**: View, cancel, and manage personal appointments
- **User Authentication**: Secure login and registration system

### Admin Features
- **Dashboard**: Analytics and overview of salon operations
- **Service Management**: Add, edit, delete salon services with media uploads
- **Offer Management**: Create and manage discount offers and promotions
- **Appointment Management**: View and manage all customer appointments
- **User Management**: Role-based access control

### Technical Features
- **Responsive Design**: Mobile-friendly interface
- **Real-time Updates**: Live availability checking
- **Media Upload**: Support for service images and videos
- **JWT Authentication**: Secure token-based authentication
- **RESTful APIs**: Clean and scalable API architecture
- **Database Validation**: Comprehensive input validation and error handling

## 🛠️ Tech Stack

### Frontend
- **React.js** (v18) - UI framework
- **Tailwind CSS** - Styling framework
- **React Router** - Client-side routing
- **React Query** - Data fetching and caching
- **React Hook Form** - Form management
- **Axios** - HTTP client
- **Lucide React** - Icon library

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Multer** - File uploads
- **Express Validator** - Input validation

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn package manager

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd salon-management
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env file with your configuration
```

#### Environment Variables (.env)

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/salon_management
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```

### 3. Database Setup

Make sure MongoDB is running on your system, then seed the database:

```bash
# Run the seed script to populate sample data
npm run seed
```

### 4. Start Backend Server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

The backend server will run on `http://localhost:5000`

### 5. Frontend Setup

```bash
# Navigate to frontend directory
cd ../frontend

# Install dependencies
npm install

# Start development server
npm start
```

The frontend will run on `http://localhost:3000`

## 📁 Project Structure

```
salon-management/
├── backend/
│   ├── config/          # Configuration files
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Custom middleware
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── scripts/         # Utility scripts
│   ├── services/        # Business logic
│   ├── uploads/         # File upload directory
│   ├── utils/           # Helper functions
│   ├── package.json
│   ├── server.js        # Main server file
│   └── .env.example
├── frontend/
│   ├── public/          # Static files
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── context/     # React context
│   │   ├── hooks/       # Custom hooks
│   │   ├── pages/       # Page components
│   │   │   ├── admin/   # Admin pages
│   │   │   ├── auth/    # Authentication pages
│   │   │   └── customer/ # Customer pages
│   │   ├── services/    # API services
│   │   ├── utils/       # Utility functions
│   │   ├── App.js       # Main App component
│   │   └── index.js     # Entry point
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

## 🔐 Default Login Credentials

### Admin Account
- **Email**: admin@salonpro.com
- **Password**: admin123

### Sample User Accounts
- **Email**: john.doe@email.com
- **Password**: user123

- **Email**: jane.smith@email.com
- **Password**: user123

## 📖 API Documentation

### Authentication Endpoints

#### POST /api/auth/register
Register a new user account.

#### POST /api/auth/login
Login with email and password.

#### GET /api/auth/me
Get current user profile.

#### PUT /api/auth/profile
Update user profile.

### Service Endpoints

#### GET /api/services
Get all services with filtering and pagination.

#### GET /api/services/:id
Get a single service by ID.

#### POST /api/services
Create a new service (Admin only).

#### PUT /api/services/:id
Update a service (Admin only).

#### DELETE /api/services/:id
Delete a service (Admin only).

### Offer Endpoints

#### GET /api/offers
Get all offers with filtering.

#### POST /api/offers
Create a new offer (Admin only).

#### PUT /api/offers/:id
Update an offer (Admin only).

#### DELETE /api/offers/:id
Delete an offer (Admin only).

### Appointment Endpoints

#### GET /api/appointments
Get appointments (user sees own, admin sees all).

#### POST /api/appointments
Create a new appointment.

#### PUT /api/appointments/:id
Update appointment status.

#### DELETE /api/appointments/:id
Cancel an appointment.

## 🎯 Key Features Explained

### Time Slot Management
- Automatic time slot generation (9 AM - 6 PM, 30-minute intervals)
- Conflict prevention to avoid double bookings
- Real-time availability checking

### Offer System
- Day-wise offers (e.g., Monday specials)
- Service-specific discounts
- Percentage and fixed amount discounts
- Minimum amount requirements
- Maximum discount limits

### Media Handling
- Support for service images and videos
- File upload with validation
- Organized storage structure

### Authentication & Authorization
- JWT-based authentication
- Role-based access control (Admin/User)
- Protected routes and middleware

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 🚀 Deployment

### Backend Deployment

1. Set production environment variables
2. Build the application: `npm run build`
3. Start with PM2 or similar process manager

### Frontend Deployment

1. Build the React app: `npm run build`
2. Deploy the `build` folder to your hosting service
3. Configure environment variables for API URL

### Environment Variables for Production

```env
NODE_ENV=production
MONGODB_URI=mongodb://your-production-db-url
JWT_SECRET=your-production-jwt-secret
PORT=5000
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check the MongoDB URI in .env file
   - Verify network connectivity

2. **JWT Token Issues**
   - Clear browser localStorage
   - Check JWT_SECRET in .env file
   - Verify token expiration

3. **File Upload Issues**
   - Ensure uploads directory exists
   - Check file size limits
   - Verify file type restrictions

4. **CORS Issues**
   - Check frontend API URL configuration
   - Verify CORS settings in backend

### Development Tips

- Use the seed script to populate sample data
- Check browser console for detailed error messages
- Use MongoDB Compass for database visualization
- Enable debug mode for detailed logging

## 📞 Support

For support and questions:
- Create an issue in the repository
- Email: support@salonpro.com
- Check the documentation for common solutions

---

**Built with ❤️ for salon businesses**
