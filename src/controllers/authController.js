// src/controllers/authController.js
const supabase = require('../supabaseClient');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
  const { name, email, password, role } = req.body;

  // Validate input
  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  // Hash password
  const saltRounds = 10;
  const password_hash = await bcrypt.hash(password, saltRounds);

  // Create user in Supabase
  const { data, error } = await supabase
    .from('users')
    .insert([{ name, email, password_hash, role }]);

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  res.status(201).json({ message: 'User registered successfully' });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  // Validate input
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  // Fetch user from Supabase
  const { data: users, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .limit(1);

  if (error || users.length === 0) {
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
};
