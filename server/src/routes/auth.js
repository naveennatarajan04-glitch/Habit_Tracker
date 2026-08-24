const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { DateTime } = require('luxon')
const prisma = require('../lib/prisma')

const router = express.Router()

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { email, password, timezone } = req.body

  if (!email || !password || !timezone) {
    return res.status(400).json({ error: 'email, password, and timezone are required' })
  }

  // Validate IANA timezone
  if (!DateTime.now().setZone(timezone).isValid) {
    return res.status(400).json({ error: 'Invalid IANA timezone' })
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return res.status(409).json({ error: 'Email already registered' })
  }

  const hashed = await bcrypt.hash(password, 12)
  const user = await prisma.user.create({
    data: { email, password: hashed, timezone },
  })

  const token = jwt.sign(
    { id: user.id, email: user.email, timezone: user.timezone },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )

  res.status(201).json({ token, user: { id: user.id, email: user.email, timezone: user.timezone } })
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' })
  }

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' })
  }

  const match = await bcrypt.compare(password, user.password)
  if (!match) {
    return res.status(401).json({ error: 'Invalid credentials' })
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, timezone: user.timezone },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )

  res.json({ token, user: { id: user.id, email: user.email, timezone: user.timezone } })
})

module.exports = router
