import nodemailer from 'nodemailer';

export async function sendMail({ to, subject, text, replyTo }) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    if (process.env.NODE_ENV !== 'production') console.log(`[mail disabled] To: ${to}\n${subject}\n${text}`);
    return false;
  }
  const port = Number(SMTP_PORT || 465);
  const transport = nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });
  await transport.sendMail({ from: `RouteX AI <${SMTP_USER}>`, to, subject, text, replyTo });
  return true;
}
