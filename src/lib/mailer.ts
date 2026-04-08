/**
 * UA Platform — Transactional Email Service
 * Phase 3: Gmail SMTP via Nodemailer
 *
 * Credentials: SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASSWORD (App Password)
 * Falls back to console log if SMTP is not configured.
 */
import nodemailer from 'nodemailer';

// Lazy-create transporter so it doesn't fail at module load in edge environments
function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: false, // TLS via STARTTLS
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
}

function isSmtpConfigured(): boolean {
  return !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD);
}

// ─── Email Templates ─────────────────────────────────────────────────────────

function otpEmailHtml(otp: string, email: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Your UA Platform Verification Code</title>
</head>
<body style="margin:0;padding:0;background:#08090d;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#08090d;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="480" cellpadding="0" cellspacing="0" style="background:#13151f;border:1px solid rgba(255,255,255,0.08);border-radius:16px;overflow:hidden;max-width:480px;width:100%;">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:32px;text-align:center;">
              <span style="font-size:1.4rem;font-weight:800;color:#fff;letter-spacing:-0.03em;">◈ UA Platform</span>
              <p style="color:rgba(255,255,255,0.7);font-size:0.85rem;margin:8px 0 0;">Email Verification</p>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:40px 32px;text-align:center;">
              <p style="color:#9ca3c8;font-size:0.9rem;margin:0 0 24px;">
                Use this 6-digit code to verify your email address for <strong style="color:#f1f2f8;">${email}</strong>
              </p>
              <!-- OTP Box -->
              <div style="background:#0c0d14;border:1px solid rgba(99,102,241,0.4);border-radius:12px;padding:28px;display:inline-block;margin:0 auto;">
                <span style="font-size:2.4rem;font-weight:900;letter-spacing:0.3em;color:#f1f2f8;font-family:'Courier New',monospace;">${otp}</span>
              </div>
              <p style="color:#5c6488;font-size:0.78rem;margin:20px 0 0;">
                This code expires in <strong style="color:#f59e0b;">10 minutes</strong>. Do not share it with anyone.
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:20px 32px;border-top:1px solid rgba(255,255,255,0.05);text-align:center;">
              <p style="color:#5c6488;font-size:0.7rem;margin:0;">
                If you did not request this, you can safely ignore this email.<br/>
                © ${new Date().getFullYear()} UA Platform · Unlisted Asset Intelligence
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function welcomeEmailHtml(name: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><title>Welcome to UA Platform</title></head>
<body style="margin:0;padding:0;background:#08090d;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#08090d;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="480" cellpadding="0" cellspacing="0" style="background:#13151f;border:1px solid rgba(255,255,255,0.08);border-radius:16px;overflow:hidden;max-width:480px;width:100%;">
          <tr>
            <td style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:32px;text-align:center;">
              <span style="font-size:1.4rem;font-weight:800;color:#fff;">◈ UA Platform</span>
              <p style="color:rgba(255,255,255,0.7);font-size:0.85rem;margin:8px 0 0;">Welcome aboard! 🎉</p>
            </td>
          </tr>
          <tr>
            <td style="padding:40px 32px;">
              <h1 style="color:#f1f2f8;font-size:1.3rem;font-weight:700;margin:0 0 16px;">Hi ${name},</h1>
              <p style="color:#9ca3c8;font-size:0.9rem;line-height:1.7;margin:0 0 24px;">
                Your UA Platform account is now verified and ready to use.<br/><br/>
                You have access to <strong style="color:#f1f2f8;">company profiles</strong>, 
                <strong style="color:#f1f2f8;">latest financials</strong>, management teams, 
                and more — completely free.
              </p>
              <p style="color:#9ca3c8;font-size:0.85rem;margin:0 0 8px;">Upgrade to <span style="color:#f59e0b;font-weight:700;">Premium</span> for:</p>
              <ul style="color:#9ca3c8;font-size:0.85rem;line-height:1.9;padding-left:20px;margin:0 0 32px;">
                <li>5-Year Financial History</li>
                <li>Cap Table &amp; Shareholding breakdown</li>
                <li>Key financial ratios</li>
                <li>Director network graph</li>
                <li>AI-powered company summaries</li>
              </ul>
              <div style="text-align:center;">
                <a href="${process.env.NEXTAUTH_URL ?? 'http://localhost:3000'}" style="display:inline-block;background:linear-gradient(135deg,#6366f1,#7c3aed);color:#fff;text-decoration:none;font-weight:700;font-size:0.9rem;padding:14px 32px;border-radius:50px;">Explore Companies →</a>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;border-top:1px solid rgba(255,255,255,0.05);text-align:center;">
              <p style="color:#5c6488;font-size:0.7rem;margin:0;">© ${new Date().getFullYear()} UA Platform · Unlisted Asset Intelligence</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ─── Public API ───────────────────────────────────────────────────────────────

export async function sendOTPEmail(to: string, otp: string): Promise<{ sent: boolean; devMode: boolean }> {
  if (!isSmtpConfigured()) {
    console.log(`\n📧 DEV — SMTP not configured. OTP for ${to}: ${otp}\n`);
    return { sent: false, devMode: true };
  }

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"UA Platform" <${process.env.SMTP_USER}>`,
      to,
      subject: `${otp} is your UA Platform verification code`,
      html: otpEmailHtml(otp, to),
      text: `Your UA Platform verification code is: ${otp}\nExpires in 10 minutes.`,
    });
    return { sent: true, devMode: false };
  } catch (err) {
    console.error('SMTP send error:', err);
    // Fallback: still log to console so dev flow isn't broken
    console.log(`\n📧 SMTP FAILED — OTP for ${to}: ${otp}\n`);
    return { sent: false, devMode: true };
  }
}

export async function sendWelcomeEmail(to: string, name: string): Promise<void> {
  if (!isSmtpConfigured()) return;
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"UA Platform" <${process.env.SMTP_USER}>`,
      to,
      subject: 'Welcome to UA Platform — Your account is ready',
      html: welcomeEmailHtml(name),
      text: `Hi ${name}, your UA Platform account is verified and ready. Visit ${process.env.NEXTAUTH_URL ?? 'http://localhost:3000'} to get started.`,
    });
  } catch (err) {
    console.error('Welcome email error:', err);
  }
}

export async function sendAlertEmail(
  to: string,
  subject: string,
  bodyHtml: string,
  bodyText: string,
): Promise<void> {
  if (!isSmtpConfigured()) return;
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"UA Platform Alerts" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html: bodyHtml,
      text: bodyText,
    });
  } catch (err) {
    console.error('Alert email error:', err);
  }
}
