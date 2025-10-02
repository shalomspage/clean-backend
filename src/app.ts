import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'

// Import routes
import authRoutes from './routes/authRoutes'
import workerRoutes from './routes/workerRoutes'
import eventRoutes from './routes/eventRoutes'
import attendanceRoutes from './routes/attendanceRoutes'
import notificationRoutes from './routes/notificationRoutes'
import postRoutes from './routes/postRoutes'
import prayerRoutes from './routes/prayerRoutes'
import donationRoutes from './routes/donationRoutes'

const app = express()

// CORS configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  optionsSuccessStatus: 200
}

// Middleware
app.use(helmet())
app.use(cors(corsOptions))
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'))
app.use(express.json())

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Church Workers API is running!',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  })
})

// API routes
app.use('/api/auth', authRoutes)
app.use('/api/workers', workerRoutes)
app.use('/api/events', eventRoutes)
app.use('/api/attendance', attendanceRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/posts', postRoutes)
app.use('/api/prayers', prayerRoutes)
app.use('/api/donations', donationRoutes)

// Debug route to see all registered routes
app.get('/api/debug/routes', (req, res) => {
  const routes: string[] = [];
  
  app._router.stack.forEach((middleware: any) => {
    if (middleware.route) {
      routes.push(`${Object.keys(middleware.route.methods)[0].toUpperCase()} ${middleware.route.path}`);
    } else if (middleware.name === 'router') {
      middleware.handle.stack.forEach((handler: any) => {
        if (handler.route) {
          const method = Object.keys(handler.route.methods)[0].toUpperCase();
          const path = handler.route.path;
          routes.push(`${method} ${path}`);
        }
      });
    }
  });
  
  res.json({ routes: routes.sort() });
});

// 404 handler
app.use('*', (_req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

// Error handler
app.use((error: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', error)
  res.status(500).json({ 
    error: 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? error.message : undefined
  })
})

export default app
