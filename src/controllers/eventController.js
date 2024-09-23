// src/controllers/eventController.js
const supabase = require('../supabaseClient');

exports.createEvent = async (req, res) => {
  const { name, description, event_datetime, duration, location } = req.body;

  // Check if user is admin
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied' });
  }

  // Create event
  const { data, error } = await supabase
    .from('events')
    .insert([{ name, description, event_datetime, duration, location }]);

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  res.status(201).json({ message: 'Event created successfully', event: data[0] });
};

exports.getEvents = async (req, res) => {
  const { data: events, error } = await supabase.from('events').select('*');

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  res.json(events);
};

exports.getEventById = async (req, res) => {
  const eventId = req.params.eventId;

  const { data: events, error } = await supabase
    .from('events')
    .select('*')
    .eq('id', eventId);

  if (error || events.length === 0) {
    return res.status(404).json({ error: 'Event not found' });
  }

  res.json(events[0]);
};
