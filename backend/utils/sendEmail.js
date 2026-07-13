const nodemailer = require('nodemailer')

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
  tls: {
    rejectUnauthorized: false, // 👈 local dev machine eke antivirus/network SSL interception eka nisa add kaḷa
  },
})

async function sendResetPasswordEmail(to, resetLink) {
  await transporter.sendMail({
    from: `"Phonexio" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Reset Your Phonexio Password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; background: #0a0e1a; color: #ffffff; border-radius: 16px;">
        <h1 style="font-size: 20px; margin-bottom: 8px;">Phonexio</h1>
        <p style="color: #8892a4; font-size: 14px; margin-bottom: 24px;">Password Reset Request</p>
        <p style="font-size: 14px; line-height: 1.6; color: #cbd5e1;">
          We received a request to reset your Phonexio account password. Click the button below to choose a new password. This link expires in 15 minutes.
        </p>
        <a href="${resetLink}" style="display: inline-block; margin: 24px 0; background: #00e5ff; color: #000; text-decoration: none; font-weight: 700; padding: 14px 28px; border-radius: 10px; font-size: 14px;">
          Reset Password
        </a>
        <p style="font-size: 12px; color: #4a5568; line-height: 1.6;">
          If you didn't request this, you can safely ignore this email — your password will remain unchanged.
        </p>
      </div>
    `,
  })
}

module.exports = { sendResetPasswordEmail }