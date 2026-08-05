import nodemailer, { type Transporter } from "nodemailer";

export class EmailNotConfiguredError extends Error {
  constructor() {
    super("El envío de email no está configurado (faltan variables SMTP_*).");
  }
}

let cachedTransporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  if (cachedTransporter) return cachedTransporter;

  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;
  if (!host || !port || !user || !pass) return null;

  cachedTransporter = nodemailer.createTransport({
    host,
    port: Number(port),
    secure: Number(port) === 465,
    auth: { user, pass },
  });
  return cachedTransporter;
}

export function isEmailConfigured() {
  return getTransporter() !== null;
}

export async function sendEmail(params: { to: string; subject: string; html: string }) {
  const transporter = getTransporter();
  if (!transporter) throw new EmailNotConfiguredError();

  const from = process.env.SMTP_FROM ?? "Mady Pilates <no-reply@madypilates.com>";
  const info = await transporter.sendMail({
    from,
    to: params.to,
    subject: params.subject,
    html: params.html,
  });

  // `false` con SMTP real (Hostinger, etc.) — solo da una URL con cuentas de
  // prueba tipo Ethereal. Útil para verificar el envío en desarrollo.
  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) console.log(`[email] preview: ${previewUrl}`);

  return info;
}
