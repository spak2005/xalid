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


exports.getAttendanceRecords = async (req, res) => {
  const eventId = req.params.eventId;

  console.log(`Fetching attendance records for eventId: ${eventId}`);

  // Check if user is admin
  if (req.user.role !== 'admin') {
    console.warn(`Access denied for user with role: ${req.user.role}`);
    return res.status(403).json({ error: 'Access denied' });
  }

  try {
    // Fetch attendance records and join with users table to get attendee details
    const { data: attendanceRecords, error } = await supabase
      .from('attendance')
      .select(`
      check_in_time,
      user_id,
        users (
          name,
          email,
          schoolId
        )
      `)
      .eq('event_id', eventId);

    if (error) {
      console.error(`Supabase fetch error: ${error.message}`);
      return res.status(500).json({ error: 'Failed to fetch attendance records' });
    }

    if (!attendanceRecords || attendanceRecords.length === 0) {
      return res.status(404).json({ error: 'No attendance records found for this event' });
    }

    // Map the attendance records to extract desired user details
    const attendees = attendanceRecords.map(record => ({
      studentId: record.user_id,
      name: record.users.name,
      email: record.users.email,
      schoolId: record.users.schoolId,
      checkInTime: record.users.check_in_time,
    }));

    res.status(200).json({ attendees });
  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};
