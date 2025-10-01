import { Request, Response } from 'express'
import prisma from '../utils/database'

export const workersController = {
  // Get all workers
  async getWorkers(_req: Request, res: Response) {
    try {
      const workers = await prisma.worker.findMany({
        orderBy: { firstName: 'asc' }
      })
      res.json(workers)
    } catch (error: any) {
      console.error('Get workers error:', error)
      res.status(500).json({ 
        error: 'Failed to fetch workers',
        details: error.message 
      })
    }
  },

  // Get worker by ID
  async getWorkerById(req: Request, res: Response) {
    try {
      const worker = await prisma.worker.findUnique({
        where: { id: req.params.id }
      })
      
      if (!worker) {
        return res.status(404).json({ error: 'Worker not found' })
      }
      
      res.json(worker)
    } catch (error: any) {
      console.error('Get worker error:', error)
      res.status(500).json({ 
        error: 'Failed to fetch worker',
        details: error.message 
      })
    }
  },

  // Get workers by role
  async getWorkersByRole(req: Request, res: Response) {
    try {
      const workers = await prisma.worker.findMany({
        where: { 
          role: req.params.role
        },
        orderBy: { firstName: 'asc' }
      })
      
      res.json(workers)
    } catch (error: any) {
      console.error('Get workers by role error:', error)
      res.status(500).json({ 
        error: 'Failed to fetch workers by role',
        details: error.message 
      })
    }
  }
}
