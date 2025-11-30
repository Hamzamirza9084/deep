# Tourism Management System

A comprehensive Tourism Management System built with React.js, Express.js, and MongoDB. This application allows users to browse and book travel packages while providing administrators with tools to manage packages and bookings.

## 🚀 Features

### User Features
- **User Authentication**: Secure registration and login with JWT tokens
- **Package Browsing**: View and filter travel packages by location, category, and price
- **Package Booking**: Book packages with detailed form validation
- **User Dashboard**: View booking history and manage reservations
- **Responsive Design**: Mobile-friendly interface with modern UI

### Admin Features
- **Admin Dashboard**: Comprehensive overview with statistics
- **Package Management**: Add, edit, and delete travel packages
- **Booking Management**: View all bookings and update their status
- **Real-time Updates**: Instant updates across the application

## 🛠️ Tech Stack

- **Frontend**: React.js, TypeScript, Tailwind CSS, React Router
- **Backend**: Node.js, Express.js, MongoDB, Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **State Management**: React Context API
- **UI Components**: Lucide React icons, React Hot Toast

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd tourism-management-system
   ```

2. **Install dependencies**
   ```bash
   # Install client dependencies
   npm install
   
   # Install server dependencies
   cd server
   npm install
   ```

3. **Environment Configuration**
   Create a `.env` file in the root directory:
   ```env
   MONGODB_URI=mongodb://localhost:27017/tourism_management
   JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
   PORT=5000
   ```

4. **Start the applications**
   
   **Option 1: Run both client and server simultaneously**
   ```bash
   npm run dev-full
   ```
   
   **Option 2: Run separately**
   ```bash
   # Terminal 1 - Start the server
   cd server
   npm start
   
   # Terminal 2 - Start the client
   npm run dev
   ```

5. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

## 🎯 Usage

### Default Accounts
- **Admin Account**: 
  - Email: admin@tourism.com
  - Password: admin123

### User Registration
Users can register with either "user" or "admin" role during registration.

## 🏗️ Project Structure

```
tourism-management-system/
├── public/                 # Static assets
├── src/                   # React application source
│   ├── components/        # Reusable components
│   ├── contexts/          # React Context providers
│   ├── pages/             # Page components
│   └── App.tsx           # Main application component
├── server/                # Express.js backend
│   ├── server.js         # Main server file
│   └── package.json      # Server dependencies
├── .env                   # Environment variables
└── README.md             # Project documentation
```

## 🔌 API Endpoints

### Authentication
- `POST /api/register` - Register a new user
- `POST /api/login` - User login

### Packages
- `GET /api/packages` - Get all packages (with filters)
- `GET /api/packages/:id` - Get package by ID

### Bookings
- `POST /api/bookings` - Create a booking
- `GET /api/bookings/user/:userId` - Get user's bookings
- `DELETE /api/bookings/:id` - Cancel a booking

### Admin Routes
- `GET /api/admin/bookings` - Get all bookings
- `PUT /api/admin/bookings/:id` - Update booking status
- `POST /api/admin/packages` - Create package
- `PUT /api/admin/packages/:id` - Update package
- `DELETE /api/admin/packages/:id` - Delete package

## 🎨 Features in Detail

### Form Validation
- Client-side validation with real-time feedback
- Email format validation
- Password strength requirements
- Date validation for travel bookings

### State Management
- User authentication state
- Booking management
- Package filtering and search
- Loading states and error handling

### Responsive Design
- Mobile-first approach
- Breakpoints for tablet and desktop
- Touch-friendly interface elements

## 🔒 Security Features

- Password hashing with bcryptjs
- JWT token authentication
- Protected routes and middleware
- Input validation and sanitization
- CORS configuration

## 🚀 Deployment

The application is ready for deployment to platforms like:
- **Frontend**: Vercel, Netlify, or Heroku
- **Backend**: Heroku, Railway, or DigitalOcean
- **Database**: MongoDB Atlas

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Support

For support, please open an issue in the GitHub repository or contact the development team.

---

Built with ❤️ using React.js, Express.js, and MongoDB