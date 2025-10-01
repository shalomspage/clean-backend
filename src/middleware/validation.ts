import { Request, Response, NextFunction } from 'express'

// Basic validation middleware
export const validateRegister = (req: Request, res: Response, next: NextFunction) => {
  const { username, email, password, firstName, lastName } = req.body
  
  if (!username || !email || !password || !firstName || !lastName) {
    return res.status(400).json({ 
      error: 'Missing required fields: username, email, password, firstName, lastName' 
    })
  }
  
  if (password.length < 6) {
    return res.status(400).json({ 
      error: 'Password must be at least 6 characters long' 
    })
  }
  
  next()
}
