// src/controllers/eventController.js
const supabase = require('../supabaseClient');

exports.createEvent = async (req, res) => {
  const { name, description, event_datetime, duration, location } = req.body;

  // Check if user is admin
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied' });
  }

  try {
    // Create event
    const { data, error } = await supabase
      .from('events')
      .insert([{ name, description, event_datetime, duration, location, created_by: req.user.userId }])
      .select(); 

    if (error) {
      console.error('Supabase fetch error:', error);
      return res.status(400).json({ error: error.message });
    }

    if (!data || data.length === 0) {
      return res.status(500).json({ error: 'Failed to create event' });
    }

    res.status(201).json({ message: 'Event created successfully', event: data[0] });
  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getEventsByUser = async (req, res) => {
  const userId = req.user.userId; 

  try {
    const { data, error } = await supabase
      .from('events')
      .select('*') 
      .eq('created_by', userId); 

    if (error) {
      console.error('Supabase fetch error:', error);
      return res.status(500).json({ error: 'Failed to fetch events' });
    }

    res.status(200).json({ events: data });
  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Server error' });
  }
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

  console.log('Fetching event with ID:', eventId);

  try {
    const { data: event, error } = await supabase
      .from('events')
      .select('*')
      .eq('id', eventId)
      .single(); // Fetch a single record

    if (error) {
      console.error('Supabase fetch error:', error);
      return res.status(500).json({ error: 'Failed to fetch event' });
    }

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.status(200).json(event);
  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};
exports.updateEvent = async (req, res) => {
  const eventId = req.params.eventId;
  const { name, description, event_datetime, duration, location } = req.body;

  // Check if user is admin
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied' });
  }

  // Update event
  const { data, error } = await supabase
    .from('events')
    .update({ name, description, event_datetime, duration, location })
    .eq('id', eventId);

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  if (data.length === 0) {
    return res.status(404).json({ error: 'Event not found' });
  }

  res.status(200).json({ message: 'Event updated successfully', event: data[0] });
};


exports.deleteEvent = async (req, res) => {
  const eventId = req.params.eventId;

  // Check if user is admin
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied' });
  }

  // Delete event
  const { data, error } = await supabase
    .from('events')
    .delete()
    .eq('id', eventId);

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  if (data.length === 0) {
    return res.status(404).json({ error: 'Event not found or already deleted' });
  }
  res.status(200).json({ message: 'Event deleted successfully' });
};

