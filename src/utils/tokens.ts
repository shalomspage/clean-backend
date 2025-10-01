import { randomBytes } from 'crypto'
import prisma from './database'

// Generate random reset token
export const generateResetToken = (): string => {
  return randomBytes(32).toString('hex')
}

// Store reset token in database
export const storeResetToken = async (userId: string, token: string): Promise<void> => {
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000) // 1 hour from now

  await prisma.user.update({
    where: { id: userId },
    data: {
      resetToken: token,
      resetTokenExpires: expiresAt,
    },
  })
}

// Verify reset token
export const verifyResetToken = async (token: string): Promise<{ isValid: boolean; userId?: string }> => {
  try {
    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpires: {
          gt: new Date(), // Token not expired
        },
      },
    })

    if (!user) {
      return { isValid: false }
    }

    return { isValid: true, userId: user.id }
  } catch (error) {
    console.error('Token verification error:', error)
    return { isValid: false }
  }
}

// Clear used reset token
export const clearResetToken = async (userId: string): Promise<void> => {
  await prisma.user.update({
    where: { id: userId },
    data: {
      resetToken: null,
      resetTokenExpires: null,
    },
  })
}
