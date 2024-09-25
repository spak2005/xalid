// src/controllers/qrController.js
const crypto = require('crypto');
const qrcode = require('qrcode');
const supabase = require('../supabaseClient'); 

exports.getQRCode = async (req, res) => {
  const eventId = req.params.eventId;

  console.log(`Request to generate QR code for eventId: ${eventId}`);

  // Check if user is admin
  if (req.user.role !== 'admin') {
    console.warn(`Access denied for user with role: ${req.user.role}`);
    return res.status(403).json({ error: 'Access denied' });
  }

  try {
    // Fetch event details using .single()
    const { data: event, error } = await supabase
      .from('events')
      .select('*')
      .eq('id', eventId)
      .single();

    if (error || !event) {
      console.error(`Event not found or fetch error: ${error ? error.message : 'No event data'}`);
      return res.status(404).json({ error: 'Event not found' });
    }

    // Calculate event end time
    const eventStartTime = new Date(event.event_datetime);
    const eventEndTime = new Date(eventStartTime.getTime() + event.duration * 60000); // duration in minutes

    const currentTime = new Date();

    // Check if current time is within event duration
    if (currentTime < eventStartTime || currentTime > eventEndTime) {
      console.warn('Attempt to generate QR code for an inactive event');
      return res.status(400).json({ error: 'Event is not currently active' });
    }

    // Round current time to the nearest 5 seconds
    const timestamp = Math.floor(currentTime.getTime() / 5000) * 5000;

    // Generate token
    const dataToHash = `${eventId}|${timestamp}`;
    const token = crypto
      .createHmac('sha256', process.env.QR_SECRET_KEY)
      .update(dataToHash)
      .digest('hex');

    // Prepare QR data
    const qrData = {
      eventId,
      timestamp,
      token,
    };

    const qrString = JSON.stringify(qrData);

    // Generate QR code image
    const qrImage = await qrcode.toDataURL(qrString);
    res.json({ qrImage });
  } catch (err) {
    console.error('Error generating QR code:', err);
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
};



exports.verifyQRCode = async (req, res) => {
  const { eventId, timestamp, token } = req.body;

  console.log(`Verifying QR code for eventId: ${eventId} at timestamp: ${timestamp}`);

  try {
    // Fetch event details using .single()
    const { data: event, error } = await supabase
      .from('events')
      .select('*')
      .eq('id', eventId)
      .single();

    if (error || !event) {
      console.error(`Event not found or fetch error: ${error ? error.message : 'No event data'}`);
      return res.status(404).json({ error: 'Event not found' });
    }

    // Calculate event end time
    const eventStartTime = new Date(event.event_datetime);
    const eventEndTime = new Date(eventStartTime.getTime() + event.duration * 60000); // duration in minutes

    const currentTime = new Date();

    // Check if current time is within event duration
    if (currentTime < eventStartTime || currentTime > eventEndTime) {
      console.warn('Attempt to verify QR code for an inactive event');
      return res.status(400).json({ error: 'Event is not currently active' });
    }

    // Verify timestamp is within acceptable range (e.g., within the last 10 seconds)
    const timeDifference = Math.abs(currentTime.getTime() - timestamp);
    if (timeDifference > 120000) { // 10 seconds tolerance 10000
      console.warn('QR code has expired');
      return res.status(400).json({ error: 'QR code has expired' });
    }

    // Recreate the token
    const dataToHash = `${eventId}|${timestamp}`;
    const expectedToken = crypto
      .createHmac('sha256', process.env.QR_SECRET_KEY)
      .update(dataToHash)
      .digest('hex');

    // Verify token
    if (expectedToken !== token) {
      console.warn('Invalid QR code token');
      return res.status(400).json({ error: 'Invalid QR code' });
    }

    // Mark attendance or proceed as needed
    // Example: Insert into attendance table
    const { data: attendance, error: attendanceError } = await supabase
      .from('attendance')
      .insert([{
        event_id: eventId,
        user_id: req.user.userId, // Assuming you have student_id in token
        check_in_time: currentTime.toISOString(),
      }]);

    if (attendanceError) {
      console.error('Attendance insert error:', attendanceError);
      return res.status(500).json({ error: 'Failed to mark attendance' });
    }

    res.status(200).json({ message: 'QR code is valid and attendance marked' });
  } catch (err) {
    console.error('Error verifying QR code:', err);
    res.status(500).json({ error: 'Failed to verify QR code' });
  }
};
