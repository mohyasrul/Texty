import { Resend } from 'resend'

type SendLicenseEmailParams = {
  to: string
  key: string
  lang: 'id' | 'en'
}

export async function sendLicenseEmail({ to, key, lang }: SendLicenseEmailParams) {
  const apiKey = process.env.RESEND_API_KEY
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'noreply@texty.app'

  if (!apiKey) {
    console.warn('RESEND_API_KEY not configured, skipping email send')
    return null
  }

  const resend = new Resend(apiKey)

  const templates = {
    en: {
      subject: 'Your Texty Pro Lifetime License Key',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <h1 style="color: #1C1C1C; font-size: 24px; margin-bottom: 16px;">Welcome to Texty Pro! 🚀</h1>
          <p style="color: #7A7268; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
            Thank you for purchasing Texty Pro Lifetime. Your license key is ready to use.
          </p>
          <div style="background: #FAF7F2; border: 2px dashed #C04A3A; border-radius: 12px; padding: 20px; margin-bottom: 24px; text-align: center;">
            <p style="color: #7A7268; font-size: 12px; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: 0.05em;">Your License Key</p>
            <p style="font-family: monospace; font-size: 20px; color: #1C1C1C; font-weight: bold; margin: 0; letter-spacing: 0.05em;">${key}</p>
          </div>
          <div style="margin-bottom: 24px;">
            <h2 style="color: #1C1C1C; font-size: 18px; margin-bottom: 12px;">How to activate:</h2>
            <ol style="color: #7A7268; font-size: 14px; line-height: 1.8; padding-left: 20px;">
              <li>Open the Texty extension</li>
              <li>Click the Settings icon</li>
              <li>Paste your license key in the License section</li>
              <li>Click "Activate License"</li>
            </ol>
          </div>
          <p style="color: #7A7268; font-size: 14px; line-height: 1.6;">
            Need help? Reply to this email or visit <a href="https://texty.app" style="color: #C04A3A;">texty.app</a>
          </p>
          <hr style="border: none; border-top: 1px solid #E8DFD0; margin: 32px 0;" />
          <p style="color: #7A7268; font-size: 12px; text-align: center;">
            Texty - The Pragmatic Expander
          </p>
        </div>
      `
    },
    id: {
      subject: 'Kunci Lisensi Texty Pro Lifetime Anda',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <h1 style="color: #1C1C1C; font-size: 24px; margin-bottom: 16px;">Selamat datang di Texty Pro! 🚀</h1>
          <p style="color: #7A7268; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
            Terima kasih telah membeli Texty Pro Lifetime. Kunci lisensi Anda siap digunakan.
          </p>
          <div style="background: #FAF7F2; border: 2px dashed #C04A3A; border-radius: 12px; padding: 20px; margin-bottom: 24px; text-align: center;">
            <p style="color: #7A7268; font-size: 12px; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: 0.05em;">Kunci Lisensi Anda</p>
            <p style="font-family: monospace; font-size: 20px; color: #1C1C1C; font-weight: bold; margin: 0; letter-spacing: 0.05em;">${key}</p>
          </div>
          <div style="margin-bottom: 24px;">
            <h2 style="color: #1C1C1C; font-size: 18px; margin-bottom: 12px;">Cara aktivasi:</h2>
            <ol style="color: #7A7268; font-size: 14px; line-height: 1.8; padding-left: 20px;">
              <li>Buka extension Texty</li>
              <li>Klik ikon Settings</li>
              <li>Tempel kunci lisensi Anda di bagian License</li>
              <li>Klik "Activate License"</li>
            </ol>
          </div>
          <p style="color: #7A7268; font-size: 14px; line-height: 1.6;">
            Butuh bantuan? Balas email ini atau kunjungi <a href="https://texty.app" style="color: #C04A3A;">texty.app</a>
          </p>
          <hr style="border: none; border-top: 1px solid #E8DFD0; margin: 32px 0;" />
          <p style="color: #7A7268; font-size: 12px; text-align: center;">
            Texty - The Pragmatic Expander
          </p>
        </div>
      `
    }
  }

  const template = templates[lang]

  try {
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to,
      subject: template.subject,
      html: template.html
    })

    if (error) {
      console.error('Failed to send license email:', error)
      throw error
    }

    return data
  } catch (error) {
    console.error('Error sending license email:', error)
    throw error
  }
}
