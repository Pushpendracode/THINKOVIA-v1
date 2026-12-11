const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

export const sendEmail = async ({ to, subject, html, text }) => {
  const key = process.env.RESEND_API_KEY
  const from = process.env.EMAIL_FROM

  if (!key || !from) {
    // Local development: no key set, so print the email instead of sending it
    console.log(`[email not sent: missing RESEND_API_KEY or EMAIL_FROM]\nTo: ${to}\n${text}`)
    return
  }

  const payload = { from, to, subject, html, text }
  if (process.env.EMAIL_REPLY_TO) payload.reply_to = process.env.EMAIL_REPLY_TO

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const detail = await res.text()
    throw new Error(`Resend error ${res.status}: ${detail}`)
  }
}

export const resetEmail = ({ name, link }) => {
  const safeName = escapeHtml(name)
  return {
    subject: 'Reset your THINKOVIA password',
    text:
      `Hi ${name},\n\n` +
      `Someone asked to reset the password for your THINKOVIA account. ` +
      `Use this link within 1 hour:\n\n${link}\n\n` +
      `If you didn't ask for this, you can ignore this email. Your password won't change.\n\n` +
      `THINKOVIA`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;color:#0f172a">
        <h2 style="color:#4f46e5">THINKOVIA</h2>
        <p>Hi ${safeName},</p>
        <p>Someone asked to reset the password for your account. This link works for <strong>1 hour</strong>.</p>
        <p>
          <a href="${link}" style="display:inline-block;background:#4f46e5;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">
            Reset password
          </a>
        </p>
        <p style="font-size:13px;color:#475569">Or paste this link into your browser:<br>${link}</p>
        <p style="font-size:13px;color:#475569">If you didn't ask for this, ignore this email. Your password won't change.</p>
      </div>`,
  }
}