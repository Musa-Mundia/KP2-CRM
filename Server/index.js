const path = require('path')
require('dotenv').config({ path: path.join(__dirname, 'config.env') })

const express = require('express')
const cors = require('cors')
const connectDB = require('./db')

// route imports
const membersRoutes = require('./Routes/members')
const attendanceRoutes = require('./Routes/attendance')
const registersRoutes = require('./Routes/registers')
const messagesRoutes = require('./Routes/messages')
const departmentRolesRoutes = require('./Routes/departmentRoles')
const soulsRoutes = require('./Routes/souls')
const formIntegrationsRoutes = require('./Routes/formIntegrations')
const webhooksRoutes = require('./Routes/webhooks')
const concernsRoutes = require('./Routes/concerns')
const sessionsRoutes = require('./Routes/sessions')
const authRoutes = require('./Routes/auth')
const siteNotificationsRoutes = require('./Routes/siteNotifications')

// jobs scheduler
const scheduler = require('./jobs/scheduler')

const app = express()

// Middleware
const allowedOrigins = process.env.FRONTEND_URL
    ? [process.env.FRONTEND_URL, 'http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175']
    : ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175']

app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (mobile apps, curl, server-to-server)
        if (!origin) return callback(null, true)
        if (allowedOrigins.includes(origin)) return callback(null, true)
        callback(new Error(`CORS: origin "${origin}" not allowed`))
    },
    credentials: true,
}))
app.use(express.json())

// Routes
app.use('/api/members', membersRoutes)
app.use('/api/attendance', attendanceRoutes)
app.use('/api/registers', registersRoutes)
app.use('/api/messages', messagesRoutes)
app.use('/api/department-roles', departmentRolesRoutes)
app.use('/api/souls', soulsRoutes)
app.use('/api/form-integrations', formIntegrationsRoutes)
app.use('/api/webhooks', webhooksRoutes)
app.use('/api/concerns', concernsRoutes)
app.use('/api/sessions', sessionsRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/site-notifications', siteNotificationsRoutes)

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

        // job scheduler initialization
        scheduler.init()
    })
})
