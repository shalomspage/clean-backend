import nodemailer from 'nodemailer'

// Email configuration
let transporter: nodemailer.Transporter

// Initialize email transporter
const initializeEmail = async () => {
  if (process.env.NODE_ENV === 'production' && process.env.SMTP_USER && process.env.SMTP_PASS) {
    // Production configuration
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  } else {
    // Development - Create new Ethereal test account
    try {
      const testAccount = await nodemailer.createTestAccount()
      
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      })

      console.log('\\n📧 ETHEREAL EMAIL SETUP COMPLETE:')
      console.log('📧 Username:', testAccount.user)
      console.log('📧 Password:', testAccount.pass)
      console.log('🔗 View emails at: https://ethereal.email/login')
      console.log('💡 Use these credentials to login and view sent emails\\n')
      
    } catch (error) {
      console.error('Failed to create Ethereal account:', error)
      // Fallback to hardcoded test account
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: 'juliana.miller@ethereal.email',
          pass: 'qjzF1jHp1vYp5X1rPy'
        }
      })
      console.log('📧 Using fallback Ethereal account')
      console.log('🔗 View emails at: https://ethereal.email/login\\n')
    }
  }

  // Verify connection
  transporter.verify((error) => {
    if (error) {
      console.log('❌ Email server connection error:', error)
    } else {
      console.log('✅ Email server is ready to send messages')
    }
  })
}

// Initialize email on module load
initializeEmail()

export interface EmailOptions {
  to: string
  subject: string
  html: string
}

export const sendEmail = async (options: EmailOptions): Promise<boolean> => {
  try {
    const mailOptions = {
      from: `"Church Workers" <${process.env.SMTP_FROM || 'church@workers.org'}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
    }

    const result = await transporter.sendMail(mailOptions)
    
    // In development, log the preview URL
    if (process.env.NODE_ENV !== 'production') {
      const previewUrl = nodemailer.getTestMessageUrl(result)
      console.log('\\n📧 EMAIL SENT SUCCESSFULLY!')
      console.log('📧 To:', options.to)
      console.log('📧 Subject:', options.subject)
      console.log('🔗 Preview URL:', previewUrl)
      console.log('💡 Click the preview URL to view the email\\n')
    }
    
    return true
  } catch (error) {
    console.error('❌ Email sending failed:', error)
    return false
  }
}

// Password reset email template
export const sendPasswordResetEmail = async (email: string, resetToken: string, userName: string): Promise<boolean> => {
  const resetLink = process.env.NODE_ENV === 'production' 
    ? `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`
    : `http://localhost:3000/reset-password?token=${resetToken}`

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2c5aa0;">Church Workers - Password Reset</h2>
      <p>Hello ${userName},</p>
      <p>You requested to reset your password. Click the link below to create a new password:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetLink}" 
           style="background-color: #2c5aa0; color: white; padding: 12px 24px; 
                  text-decoration: none; border-radius: 4px; display: inline-block;">
          Reset Your Password
        </a>
      </div>
      <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p style="margin: 0; font-size: 14px; color: #666;">
          <strong>For testing purposes:</strong><br>
          Reset Token: <code>${resetToken}</code><br>
          You can also use this token directly in your API client.
        </p>
      </div>
      <p>This link will expire in 1 hour for security reasons.</p>
      <p>If you didn't request this reset, please ignore this email.</p>
      <br>
      <p>Blessings,<br>The Church Team</p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
      <p style="color: #666; font-size: 12px;">
        If the button doesn't work, copy and paste this link in your browser:<br>
        ${resetLink}
      </p>
    </div>
  `

  return await sendEmail({
    to: email,
    subject: 'Reset Your Church Workers Password',
    html,
  })
}
