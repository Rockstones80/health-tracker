const router = require('express').Router();
const auth = require('../middleware/auth');
const Activity = require('../models/Activity');

// GET /api/activities
router.get('/', auth, async (req, res) => {
  try {
    const { type, startDate, endDate, days = 7 } = req.query;
    const query = { user: req.userId };

    if (type && type !== 'all') query.type = type;

    const dateFilter = {};
    if (startDate) {
      dateFilter.$gte = new Date(startDate);
    } else {
      dateFilter.$gte = new Date(Date.now() - Number(days) * 24 * 60 * 60 * 1000);
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      dateFilter.$lte = end;
    }
    query.date = dateFilter;

    const activities = await Activity.find(query).sort({ date: -1 }).limit(500);
    res.json(activities);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/activities
router.post('/', auth, async (req, res) => {
  try {
    const { date, type, value, unit, notes } = req.body;

    if (!type || value == null || !unit)
      return res.status(400).json({ message: 'type, value, and unit are required' });

    if (value < 0)
      return res.status(400).json({ message: 'Value must be a positive number' });

    const activity = await Activity.create({
      user: req.userId,
      date: date ? new Date(date) : new Date(),
      type,
      value: Number(value),
      unit,
      notes,
    });

    res.status(201).json(activity);
  } catch (err) {
    if (err.name === 'ValidationError')
      return res.status(400).json({ message: err.message });
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/activities/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const activity = await Activity.findOne({ _id: req.params.id, user: req.userId });
    if (!activity)
      return res.status(404).json({ message: 'Activity not found' });

    await activity.deleteOne();
    res.json({ message: 'Activity deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
