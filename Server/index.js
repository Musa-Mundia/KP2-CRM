const path = require('path')
require('dotenv').config({ path: path.join(__dirname, 'config.env') })

const express = require('express')
const cors = require('cors')
const connectDB = require('./db')

// Import routes
const membersRoutes = require('./routes/members')
const attendanceRoutes = require('./routes/attendance')
const registersRoutes = require('./routes/registers')
const messagesRoutes = require('./routes/messages')

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// Routes
app.use('/api/members', membersRoutes)
app.use('/api/attendance', attendanceRoutes)
app.use('/api/registers', registersRoutes)
app.use('/api/messages', messagesRoutes)

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack)
    res.status(500).json({ message: 'Something went wrong!' })
})

// Connect to database and start server
const PORT = process.env.PORT || 3000

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`)
    })
})
