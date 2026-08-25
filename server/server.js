import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import { initDb } from './db.js';
import { User } from './models/User.js';
import { Expense } from './models/Expense.js';

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'spendwise_jwt_secure_secret_key_123';

app.use(cors());
app.use(express.json({ limit: '2mb' })); // Support larger base64 avatar uploads

// Initialize MongoDB database
initDb().catch((err) => {
  console.error('Database initialization failed:', err);
});

// Middleware: Authenticate JWT Token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Authorization token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.userId = decoded.userId;
    next();
  });
};

// Route: Register
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required' });
  }

  try {
    const formattedEmail = email.toLowerCase().trim();
    
    // Check if user exists
    const existingUser = await User.findOne({ email: formattedEmail });
    if (existingUser) {
      return res.status(400).json({ message: 'Email is already registered' });
    }
    
    // Create new user in DB
    const newUser = await User.create({
      name: name.trim(),
      email: formattedEmail,
      password,
      monthlySalary: 5000,
      monthlyBudget: 2000,
      budgetAlertThreshold: 80,
      budgetAlertsEnabled: true
    });

    // Generate JWT token using user's Mongoose ID string
    const token = jwt.sign({ userId: newUser.id }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({ user: newUser, token });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Internal server error during registration' });
  }
});

// Route: Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const formattedEmail = email.toLowerCase().trim();
    
    // Fetch user
    const user = await User.findOne({ email: formattedEmail });
    if (!user || user.password !== password) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Generate Token
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });

    // Exclude password
    const userProfile = user.toJSON();
    delete userProfile.password;

    res.json({ user: userProfile, token });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Internal server error during login' });
  }
});

// Route: Get Current User details
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    console.error('Fetch user session error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Route: Update Profile
app.patch('/api/profile', authenticateToken, async (req, res) => {
  const { name, email, monthlySalary, monthlyBudget, profilePic, budgetAlertThreshold, budgetAlertsEnabled } = req.body;

  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prepare fields to update
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (email !== undefined) updates.email = email.toLowerCase().trim();
    if (monthlySalary !== undefined) updates.monthlySalary = monthlySalary;
    if (monthlyBudget !== undefined) updates.monthlyBudget = monthlyBudget;
    if (profilePic !== undefined) updates.profilePic = profilePic;
    if (budgetAlertThreshold !== undefined) updates.budgetAlertThreshold = budgetAlertThreshold;
    if (budgetAlertsEnabled !== undefined) updates.budgetAlertsEnabled = budgetAlertsEnabled;

    const updatedUser = await User.findByIdAndUpdate(req.userId, updates, { new: true });
    res.json(updatedUser);
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ message: 'Failed to update user profile' });
  }
});

// Route: Get Expenses
app.get('/api/expenses', authenticateToken, async (req, res) => {
  try {
    const expenses = await Expense.find({ userId: req.userId });
    res.json(expenses);
  } catch (err) {
    console.error('Fetch expenses error:', err);
    res.status(500).json({ message: 'Failed to retrieve expenses' });
  }
});

// Route: Create Expense
app.post('/api/expenses', authenticateToken, async (req, res) => {
  const { date, category, type, amount, paymentMode, description, notes } = req.body;

  if (!date || !category || !type || !amount || !paymentMode || !description) {
    return res.status(400).json({ message: 'Required transaction fields are missing' });
  }

  try {
    const created = await Expense.create({
      userId: req.userId,
      date,
      category,
      type,
      amount,
      paymentMode,
      description,
      notes: notes || ''
    });
    res.status(201).json(created);
  } catch (err) {
    console.error('Create expense error:', err);
    res.status(500).json({ message: 'Failed to log the transaction' });
  }
});

// Route: Update Expense
app.put('/api/expenses/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { date, category, type, amount, paymentMode, description, notes } = req.body;

  try {
    // Check ownership & fetch document
    const tx = await Expense.findOne({ _id: id, userId: req.userId });
    if (!tx) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    if (date !== undefined) tx.date = date;
    if (category !== undefined) tx.category = category;
    if (type !== undefined) tx.type = type;
    if (amount !== undefined) tx.amount = amount;
    if (paymentMode !== undefined) tx.paymentMode = paymentMode;
    if (description !== undefined) tx.description = description;
    if (notes !== undefined) tx.notes = notes || '';

    const updated = await tx.save();
    res.json(updated);
  } catch (err) {
    console.error('Update expense error:', err);
    res.status(500).json({ message: 'Failed to modify transaction detail' });
  }
});

// Route: Delete Expense
app.delete('/api/expenses/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await Expense.deleteOne({ _id: id, userId: req.userId });
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    res.json({ message: 'Transaction deleted successfully' });
  } catch (err) {
    console.error('Delete expense error:', err);
    res.status(500).json({ message: 'Failed to remove transaction' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Express API server running on port ${PORT}`);
});
