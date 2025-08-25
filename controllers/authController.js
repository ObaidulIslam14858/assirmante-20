const User = require('../models/User')
const generateToken = require('../utils/generateToken')

// Register
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, phoneNumber } = req.body

    const userExists = await User.findOne({ email })
    if (userExists)
      return res.status(400).json({ message: 'User already exists' })

    const user = await User.create({ name, email, password, phoneNumber })

    const token = generateToken(res, user._id)
    res.status(201).json({ user, token })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Login
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email })

    if (user && (await user.matchPassword(password))) {
      const token = generateToken(res, user._id)
      res.json({ user, token })
    } else {
      res.status(401).json({ message: 'Invalid credentials' })
    }
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Get Profile
exports.getProfile = async (req, res) => {
  try {
    if (!req.user) return res.status(404).json({ message: 'User not found' })
    res.json(req.user)
  } catch (error) {
    console.error('Get Profile Error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

// Update Profile
exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
    if (!user) return res.status(404).json({ message: 'User not found' })

    user.name = req.body.name || user.name
    user.phoneNumber = req.body.phoneNumber || user.phoneNumber
    if (req.body.password) user.password = req.body.password

    await user.save()
    res.json(user)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}
