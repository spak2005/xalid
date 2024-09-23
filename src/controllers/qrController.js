// src/controllers/qrController.js
const crypto = require('crypto');
const qrcode = require('qrcode');
const supabase = require('../supabaseClient'); 

exports.getQRCode = async (req, res) => {
  const eventId = req.params.eventId;

  // Check if user is admin
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied' });
  }

  // Fetch event details
  const { data: events, error } = await supabase
    .from('events')
    .select('*')
    .eq('id', eventId);

  if (error || events.length === 0) {
    return res.status(404).json({ error: 'Event not found' });
  }

  const event = events[0];

  // Calculate event end time
  const eventStartTime = new Date(event.event_datetime);
  const eventEndTime = new Date(eventStartTime.getTime() + event.duration * 60000); // duration in minutes

  const currentTime = new Date();

  // Check if current time is within event duration
  if (currentTime < eventStartTime || currentTime > eventEndTime) {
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
  try {
    const qrImage = await qrcode.toDataURL(qrString);
    res.json({ qrImage });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
};


exports.verifyQRCode = async (req, res) => {
  const { eventId, timestamp, token } = req.body;

  // Fetch event details
  const { data: events, error } = await supabase
    .from('events')
    .select('*')
    .eq('id', eventId);

  if (error || events.length === 0) {
    return res.status(404).json({ error: 'Event not found' });
  }

  const event = events[0];

  // Calculate event end time
  const eventStartTime = new Date(event.event_datetime);
  const eventEndTime = new Date(eventStartTime.getTime() + event.duration * 60000); // duration in minutes

  const currentTime = new Date();

  // Check if current time is within event duration
  if (currentTime < eventStartTime || currentTime > eventEndTime) {
    return res.status(400).json({ error: 'Event is not currently active' });
  }

  // Verify timestamp is within acceptable range (e.g., within the last 10 seconds)
  const timeDifference = Math.abs(currentTime.getTime() - timestamp);
  if (timeDifference > 10000) { // 10 seconds tolerance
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
    return res.status(400).json({ error: 'Invalid QR code' });
  }

  // Mark attendance or proceed as needed
  res.status(200).json({ message: 'QR code is valid' });
};
