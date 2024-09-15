// src/controllers/qrController.js
const crypto = require('crypto');
const qrcode = require('qrcode');

exports.getQRCode = async (req, res) => {
  const eventId = req.params.eventId;

  // Check if user is admin
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied' });
  }

  const timestamp = Math.floor(Date.now() / 5000) * 5000; // Round to nearest 5 seconds

  const data = `${eventId}|${timestamp}`;
  const token = crypto
    .createHmac('sha256', process.env.QR_SECRET_KEY)
    .update(data)
    .digest('hex');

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
