// src/controllers/authController.js
const supabase = require('../supabaseClient');
const bcrypt = require('bcryptjs'); // Using bcryptjs for compatibility
const jwt = require('jsonwebtoken');

// Allowed roles: 'student' and 'admin'
const allowedRoles = ['student', 'admin'];

// Register Controller
exports.register = async (req, res) => {
  try {
    const { name, email, password, role, schoolId, classification } = req.body;

    // Validate required fields
    if (!name || !email || !password || !role || !schoolId || !classification) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Validate role
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ error: 'Invalid role provided. Must be "student" or "admin".' });
    }

    // Check if user already exists
    const { data: existingUser, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .limit(1);

    if (fetchError) {
      return res.status(500).json({ error: 'Database error occurred while checking user' });
    }

    if (existingUser && existingUser.length > 0) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    // Hash the password
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);

    // Create user in Supabase
    const { data, error } = await supabase
      .from('users')
      .insert([{ name, email, password_hash, role, schoolId, classification }]);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    console.error('Registration Error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// Login Controller
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Fetch user from Supabase
    const { data: users, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .limit(1);

    if (fetchError) {
      return res.status(500).json({ error: 'Database error occurred while fetching user' });
    }

    if (!users || users.length === 0) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const user = users[0];

    // Compare password
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET_KEY,
      { expiresIn: '1h' }
    );

    res.json({ token });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};
