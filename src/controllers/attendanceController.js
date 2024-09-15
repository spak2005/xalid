// src/controllers/attendanceController.js
const supabase = require('../supabaseClient');
const crypto = require('crypto');

exports.checkIn = async (req, res) => {
  const { eventId, timestamp, token } = req.body;
  const userId = req.user.userId;

  // Validate input
  if (!eventId || !timestamp || !token) {
    return res.status(400).json({ error: 'Invalid data' });
  }

  // Recreate token
  const tokenData = `${eventId}|${timestamp}`;
  const expectedToken = crypto
    .createHmac('sha256', process.env.QR_SECRET_KEY)
    .update(tokenData)
    .digest('hex');

  // Check if token matches
  if (token !== expectedToken) {
    return res.status(400).json({ error: 'Invalid QR code' });
  }

  // Check if QR code is expired (older than 5 seconds)
  const currentTime = Date.now();
  if (currentTime - timestamp > 5000) {
    return res.status(400).json({ error: 'QR code expired' });
  }

  // Check if attendance already recorded
  const { data: attendanceExists, error: attendanceError } = await supabase
    .from('attendance')
    .select('*')
    .eq('user_id', userId)
    .eq('event_id', eventId);

  if (attendanceError) {
    return res.status(500).json({ error: 'Database error' });
  }

  if (attendanceExists.length > 0) {
    return res.status(400).json({ error: 'Attendance already recorded' });
  }

  // Record attendance
  const { data: insertResult, error: insertError } = await supabase.from('attendance').insert([
    {
      user_id: userId,
      event_id: eventId,
    },
  ]);

  if (insertError) {
    return res.status(500).json({ error: 'Failed to record attendance' });
  }

  res.json({ message: 'Attendance recorded successfully' });
};
