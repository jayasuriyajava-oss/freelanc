import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
  port: Number(process.env.SMTP_PORT || 2525),
  secure: false, // Port 587 uses STARTTLS, not SSL
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
})

export async function sendVerificationEmail(to: string, otp: string) {
  console.log('====================================')
  console.log('sendVerificationEmail() called')
  console.log('Recipient:', to)
  console.log('SMTP_HOST:', process.env.SMTP_HOST)
  console.log('SMTP_PORT:', process.env.SMTP_PORT)
  console.log('SMTP_USER:', process.env.SMTP_USER)
  console.log('SMTP_FROM:', process.env.SMTP_FROM)
  console.log('====================================')

  const mailOptions = {
    from: process.env.SMTP_FROM || 'noreply@lifequest.ai',
    to,
    subject: 'LifeQuest AI - Verify Your Email',
    html: `
      <div style="font-family: Arial, sans-serif; max-width:600px; margin:auto; padding:20px;">
        <h2>Welcome to LifeQuest AI</h2>

        <p>Your verification code is:</p>

        <h1 style="letter-spacing:4px;">
          ${otp}
        </h1>

        <p>This code expires in 15 minutes.</p>
      </div>
    `,
  }

  try {
    console.log('Verifying SMTP connection...')

    await transporter.verify()

    console.log('SMTP connection verified successfully.')

    console.log('Sending email...')

    const info = await transporter.sendMail(mailOptions)

    console.log('Email sent successfully!')
    console.log(info)
  } catch (error) {
    console.error('========== MAILTRAP ERROR ==========')
    console.error(error)
    console.error('====================================')

    throw error
  }
}