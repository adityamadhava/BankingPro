import nodemailer from "nodemailer";

const smtpHost = process.env.SMTP_HOST || "smtp.gmail.com";
const smtpPort = Number(process.env.SMTP_PORT || 587);
const smtpSecure = String(process.env.SMTP_SECURE || "false").toLowerCase() === "true";
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;

const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpSecure,
  auth: smtpUser && smtpPass ? { user: smtpUser, pass: smtpPass } : undefined
});

export async function sendLoginOtpEmail({ toEmail, otpCode }) {
  if (!smtpUser || !smtpPass) {
    throw new Error("SMTP credentials are not configured");
  }

  const fromEmail = process.env.SMTP_FROM_EMAIL || smtpUser;
  const fromName = process.env.SMTP_FROM_NAME || "WebTech-SMTP-App";

  await transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to: toEmail,
    subject: "Your login OTP",
    text: `Your OTP for login is: ${otpCode}. It will expire in 5 minutes.`,
    html: `<p>Your OTP for login is: <b>${otpCode}</b></p><p>It will expire in 5 minutes.</p>`
  });
}
