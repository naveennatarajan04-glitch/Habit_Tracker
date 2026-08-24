const express = require('express')
const prisma = require('../lib/prisma')
const auth = require('../middleware/auth')
const { getTodayLocal, validateLocalDate, calculateStreaks } = require('../lib/timezone')

const router = express.Router()
router.use(auth)

// GET /api/habits — list all habits with streak info
router.get('/', async (req, res) => {
  const habits = await prisma.habit.findMany({
    where: { userId: req.user.id },
    include: { checkIns: { select: { localDate: true } } },
    orderBy: { createdAt: 'asc' },
  })

  const result = habits.map(h => {
    const dates = h.checkIns.map(c => c.localDate)
    const { currentStreak, longestStreak } = calculateStreaks(dates, req.user.timezone)
    const todayLocal = getTodayLocal(req.user.timezone)
    return {
      id: h.id,
      name: h.name,
      description: h.description,
      createdAt: h.createdAt,
      currentStreak,
      longestStreak,
      checkedInToday: dates.includes(todayLocal),
    }
  })

  res.json(result)
})

// POST /api/habits — create a habit
router.post('/', async (req, res) => {
  const { name, description } = req.body
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'name is required' })
  }

  const habit = await prisma.habit.create({
    data: { name: name.trim(), description: description?.trim() || null, userId: req.user.id },
  })

  res.status(201).json({ ...habit, currentStreak: 0, longestStreak: 0, checkedInToday: false })
})

// DELETE /api/habits/:id — delete a habit
router.delete('/:id', async (req, res) => {
  const habitId = parseInt(req.params.id)
  const habit = await prisma.habit.findFirst({ where: { id: habitId, userId: req.user.id } })
  if (!habit) return res.status(404).json({ error: 'Habit not found' })

  await prisma.checkIn.deleteMany({ where: { habitId } })
  await prisma.habit.delete({ where: { id: habitId } })
  res.json({ message: 'Deleted' })
})

// POST /api/habits/:id/checkin — log a check-in
router.post('/:id/checkin', async (req, res) => {
  const habitId = parseInt(req.params.id)
  const habit = await prisma.habit.findFirst({ where: { id: habitId, userId: req.user.id } })
  if (!habit) return res.status(404).json({ error: 'Habit not found' })

  // Default to today if no date provided
  const localDate = req.body.date || getTodayLocal(req.user.timezone)

  const validation = validateLocalDate(localDate, req.user.timezone)
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error })
  }

  try {
    const checkIn = await prisma.checkIn.create({
      data: { habitId, localDate },
    })
    res.status(201).json(checkIn)
  } catch (err) {
    // Unique constraint violation = duplicate
    if (err.code === 'P2002') {
      return res.status(409).json({ error: `Already checked in for ${localDate}` })
    }
    throw err
  }
})

// GET /api/habits/:id/checkins — get all check-in dates for a habit
router.get('/:id/checkins', async (req, res) => {
  const habitId = parseInt(req.params.id)
  const habit = await prisma.habit.findFirst({ where: { id: habitId, userId: req.user.id } })
  if (!habit) return res.status(404).json({ error: 'Habit not found' })

  const checkIns = await prisma.checkIn.findMany({
    where: { habitId },
    select: { localDate: true },
    orderBy: { localDate: 'desc' },
  })

  res.json(checkIns.map(c => c.localDate))
})

module.exports = router
