// userRoutes.js
const express = require('express');
const router = express.Router();
const supabase = require('../supabaseClient');
const authenticateToken = require('../middlewares/authMiddleware');

// GET /api/user/profile
router.get('/profile', authenticateToken, async (req, res) => {
  const userId = req.user.userId;

  console.log('Authenticated User ID:', userId); // Debugging line

  if (!userId) {
    console.error('User ID is undefined.');
    return res.status(400).json({ error: 'User ID is missing from token.' });
  }

  try {
    const { data, error } = await supabase
      .from('users') 
      .select('id, name, email, role') // Select necessary fields
      .eq('id', userId)
      .single();

    if (error) {
      console.error('Supabase fetch error:', error);
      return res.status(500).json({ error: 'Failed to fetch user data' });
    }

    res.status(200).json({ user: data });
  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
