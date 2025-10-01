import multer from 'multer'
import path from 'path'

// Configure multer for file uploads
const storage = multer.memoryStorage()
export const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
    const mimetype = allowedTypes.test(file.mimetype)

    if (mimetype && extname) {
      return cb(null, true)
    } else {
      cb(new Error('Only image files are allowed'))
    }
  },
})

// Development mock - returns placeholder URLs
export const uploadToCloudinary = async (fileBuffer: Buffer, folder: string = 'church-workers'): Promise<string> => {
  console.log('📸 [DEV] Image upload simulated - file size:', fileBuffer.length, 'bytes')
  
  // Simulate upload delay
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  // Return a nice church-themed placeholder
  return `https://via.placeholder.com/500x500/2c5aa0/ffffff?text=Church+Avatar`
}

// Mock deletion
export const deleteFromCloudinary = async (publicId: string): Promise<void> => {
  console.log('📸 [DEV] Image deletion simulated for:', publicId)
}

// Mock public ID extraction
export const getPublicIdFromUrl = (url: string): string => {
  return 'dev-mock-avatar-id'
}
