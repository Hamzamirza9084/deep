const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/tourism_management';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

const db = mongoose.connection;

db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', () => {
  console.log('Connected to MongoDB');
});

// User Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Package Schema
const packageSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  location: { type: String, required: true },
  price: { type: Number, required: true },
  duration: { type: String, required: true },
  image: { type: String, required: true },
  highlights: [String],
  category: { type: String, required: true },
  rating: { type: Number, default: 4.5 },
  createdAt: { type: Date, default: Date.now }
});

const Package = mongoose.model('Package', packageSchema);

// Booking Schema
const bookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  packageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Package', required: true },
  customerName: { type: String, required: true },
  customerEmail: { type: String, required: true },
  phone: { type: String, required: true },
  travelDate: { type: Date, required: true },
  travelersCount: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' },
  specialRequests: { type: String },
  createdAt: { type: Date, default: Date.now }
});

const Booking = mongoose.model('Booking', bookingSchema);

// JWT Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key', (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Admin middleware
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// Routes

// Register
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role: role || 'user'
    });

    await user.save();

    // Generate token
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'fallback_secret_key',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'fallback_secret_key',
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all packages
app.get('/api/packages', async (req, res) => {
  try {
    const { location, category, minPrice, maxPrice, search } = req.query;
    let query = {};

    if (location) query.location = new RegExp(location, 'i');
    if (category) query.category = new RegExp(category, 'i');
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { location: new RegExp(search, 'i') }
      ];
    }

    const packages = await Package.find(query).sort({ createdAt: -1 });
    res.json(packages);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get package by ID
app.get('/api/packages/:id', async (req, res) => {
  try {
    const package = await Package.findById(req.params.id);
    if (!package) {
      return res.status(404).json({ message: 'Package not found' });
    }
    res.json(package);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create booking
app.post('/api/bookings', authenticateToken, async (req, res) => {
  try {
    const { packageId, customerName, customerEmail, phone, travelDate, travelersCount, specialRequests } = req.body;

    // Get package details
    const package = await Package.findById(packageId);
    if (!package) {
      return res.status(404).json({ message: 'Package not found' });
    }

    const totalAmount = package.price * travelersCount;

    const booking = new Booking({
      userId: req.user.userId,
      packageId,
      customerName,
      customerEmail,
      phone,
      travelDate,
      travelersCount,
      totalAmount,
      specialRequests
    });

    await booking.save();

    // Populate package details for response
    await booking.populate('packageId');
    
    res.status(201).json({
      message: 'Booking created successfully',
      booking
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user bookings
app.get('/api/bookings/user/:userId', authenticateToken, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.params.userId })
      .populate('packageId')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Cancel booking
app.delete('/api/bookings/:id', authenticateToken, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns the booking or is admin
    if (booking.userId.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Admin Routes

// Get all bookings (Admin only)
app.get('/api/admin/bookings', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('userId', 'name email')
      .populate('packageId')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update booking status (Admin only)
app.put('/api/admin/bookings/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('packageId');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    res.json({ message: 'Booking status updated successfully', booking });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Add package (Admin only)
app.post('/api/admin/packages', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const package = new Package(req.body);
    await package.save();
    res.status(201).json({ message: 'Package created successfully', package });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update package (Admin only)
app.put('/api/admin/packages/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const package = await Package.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!package) {
      return res.status(404).json({ message: 'Package not found' });
    }
    res.json({ message: 'Package updated successfully', package });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete package (Admin only)
app.delete('/api/admin/packages/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const package = await Package.findByIdAndDelete(req.params.id);
    if (!package) {
      return res.status(404).json({ message: 'Package not found' });
    }
    res.json({ message: 'Package deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Initialize default admin user and sample data
const initializeData = async () => {
  try {
    // Check if admin exists
    const adminExists = await User.findOne({ email: 'admin@tourism.com' });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const admin = new User({
        name: 'System Admin',
        email: 'admin@tourism.com',
        password: hashedPassword,
        role: 'admin'
      });
      await admin.save();
      console.log('Default admin user created');
    }

    // Check if packages exist
    const packageCount = await Package.countDocuments();
    if (packageCount === 0) {
      const samplePackages = [
        {
          name: 'Tropical Paradise Bali',
          description: 'Experience the beauty of Bali with pristine beaches, ancient temples, and vibrant culture.',
          location: 'Bali, Indonesia',
          price: 1299,
          duration: '7 days, 6 nights',
          image: 'https://images.pexels.com/photos/2161449/pexels-photo-2161449.jpeg',
          highlights: ['Beach resorts', 'Temple visits', 'Cultural shows', 'Spa treatments'],
          category: 'Beach'
        },
        {
          name: 'Himalayan Adventure Trek',
          description: 'Conquer the majestic Himalayas with guided trekking and breathtaking mountain views.',
          location: 'Nepal',
          price: 1899,
          duration: '12 days, 11 nights',
          image: 'https://images.pexels.com/photos/1386609/pexels-photo-1386609.jpeg',
          highlights: ['Mountain trekking', 'Base camp visits', 'Local culture', 'Professional guides'],
          category: 'Adventure'
        },
        {
          name: 'European City Explorer',
          description: 'Discover the charm of European capitals with guided tours and cultural experiences.',
          location: 'Paris, Rome, Barcelona',
          price: 2299,
          duration: '10 days, 9 nights',
          image: 'https://images.pexels.com/photos/1308940/pexels-photo-1308940.jpeg',
          highlights: ['Historic landmarks', 'Local cuisine', 'Art museums', 'City tours'],
          category: 'Cultural'
        },
        {
          name: 'Safari Wildlife Experience',
          description: 'Witness the Big Five and incredible wildlife in their natural habitat.',
          location: 'Kenya, Africa',
          price: 2799,
          duration: '8 days, 7 nights',
          image: 'https://images.pexels.com/photos/59989/elephant-herd-elephants-african-bush-elephant-africa-59989.jpeg',
          highlights: ['Game drives', 'Wildlife photography', 'Luxury lodges', 'Cultural visits'],
          category: 'Wildlife'
        },
        {
          name: 'Japanese Cultural Journey',
          description: 'Immerse yourself in Japanese traditions, cuisine, and modern culture.',
          location: 'Tokyo, Kyoto, Osaka',
          price: 2199,
          duration: '9 days, 8 nights',
          image: 'https://images.pexels.com/photos/1440476/pexels-photo-1440476.jpeg',
          highlights: ['Temple visits', 'Traditional ceremonies', 'Sushi making', 'Cherry blossoms'],
          category: 'Cultural'
        },
        {
          name: 'Caribbean Island Hopping',
          description: 'Explore multiple Caribbean islands with crystal clear waters and white sand beaches.',
          location: 'Bahamas, Jamaica, Barbados',
          price: 1699,
          duration: '6 days, 5 nights',
          image: 'https://images.pexels.com/photos/1001682/pexels-photo-1001682.jpeg',
          highlights: ['Island hopping', 'Snorkeling', 'Beach parties', 'Local cuisine'],
          category: 'Beach'
        }
      ];

      await Package.insertMany(samplePackages);
      console.log('Sample packages created');
    }
  } catch (error) {
    console.error('Error initializing data:', error);
  }
};

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  initializeData();
});

module.exports = app;