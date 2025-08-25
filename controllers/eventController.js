const Event = require('../models/Event')
const mongoose = require('mongoose')

// Create Event
exports.createEvent = async (req, res) => {
  try {
    const event = await Event.create({ ...req.body, createdBy: req.user._id })
    res.status(201).json(event)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Get All Events
exports.getAllEvents = async (req, res) => {
  try {
    const events = await Event.find()
    res.json(events)
  } catch (error) {
    console.error('Get All Events Error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

// Get Single Event
exports.getEventById = async (req, res) => {
  try {
    const { id } = req.params
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid Event ID' })
    }

    const event = await Event.findById(id)
    if (!event) return res.status(404).json({ message: 'Event not found' })

    res.json(event)
  } catch (error) {
    console.error('Get Event By ID Error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

// Update Event (only by creator)
exports.updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
    if (!event) return res.status(404).json({ message: 'Event not found' })

    if (event.createdBy.toString() !== req.user._id.toString())
      return res.status(401).json({ message: 'Not authorized' })

    Object.assign(event, req.body)
    await event.save()

    res.json(event)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// Delete Event (only by creator)
exports.deleteEvent = async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid Event ID' })
    }
    const event = await Event.findById(id)
    if (!event) return res.status(404).json({ message: 'Event not found' })

    if (event.createdBy.toString() !== req.user._id.toString())
      return res.status(401).json({ message: 'Not authorized' })

    await event.deleteOne()

    res.json({ message: 'Event removed successfully' })
  } catch (error) {
    console.error('Delete Event Error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}
