const nodemailer = require('nodemailer');
const config = require('../config');
const { generateBookingPdf } = require('../utils/pdfGenerator');

let transporter;

const initTransporter = async () => {
  if (config.smtpUser && config.smtpPass) {
    transporter = nodemailer.createTransport({
      host: config.smtpHost,
      port: config.smtpPort,
      secure: config.smtpPort === 465,
      auth: {
        user: config.smtpUser,
        pass: config.smtpPass,
      },
    });
  } else {
    // Use Ethereal test account for development
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    console.log('Email: Using Ethereal test account -', testAccount.user);
  }
};

const sendBookingConfirmation = async (booking, user, flight) => {
  if (!transporter) await initTransporter();

  const passengerRows = booking.passengers
    .map(
      (p, i) =>
        `<tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0">${i + 1}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0">${p.name}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0">${p.passportNumber}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0">${p.seatNumber}</td>
        </tr>`
    )
    .join('');

  const departureDate = new Date(flight.departureTime).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
  const departureTime = new Date(flight.departureTime).toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit',
  });
  const arrivalTime = new Date(flight.arrivalTime).toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit',
  });

  const html = `
  <!DOCTYPE html>
  <html>
  <head><meta charset="utf-8"></head>
  <body style="margin:0;padding:0;background:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif">
    <div style="max-width:600px;margin:0 auto;background:#ffffff">
      <!-- Header -->
      <div style="background:linear-gradient(135deg,#0284c7,#0369a1);padding:32px;text-align:center">
        <h1 style="color:#fff;margin:0;font-size:28px">✈ SkyTracker</h1>
        <p style="color:#bae6fd;margin:8px 0 0;font-size:14px">Booking Confirmation</p>
      </div>

      <!-- Success Banner -->
      <div style="background:#f0fdf4;border-bottom:2px solid #22c55e;padding:20px 32px;text-align:center">
        <h2 style="color:#166534;margin:0;font-size:20px">Booking Confirmed!</h2>
        <p style="color:#15803d;margin:8px 0 0;font-size:14px">Reference: <strong style="font-family:monospace;font-size:16px;letter-spacing:1px">${booking.bookingReference}</strong></p>
      </div>

      <!-- Content -->
      <div style="padding:32px">
        <p style="color:#334155;margin:0 0 24px">Hi <strong>${user.name}</strong>,</p>
        <p style="color:#475569;margin:0 0 24px;line-height:1.6">Your flight has been booked successfully. Here are your booking details:</p>

        <!-- Flight Card -->
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:24px;margin-bottom:24px">
          <div style="display:flex;justify-content:space-between;margin-bottom:16px">
            <span style="color:#64748b;font-size:13px">${flight.airline}</span>
            <span style="color:#0284c7;font-weight:700;font-size:15px">${flight.flightNumber}</span>
          </div>

          <table style="width:100%;border-collapse:collapse">
            <tr>
              <td style="text-align:left;padding:8px 0">
                <div style="font-size:28px;font-weight:700;color:#0f172a">${flight.origin.code}</div>
                <div style="font-size:13px;color:#64748b">${flight.origin.city}</div>
                <div style="font-size:14px;font-weight:600;color:#334155;margin-top:4px">${departureTime}</div>
              </td>
              <td style="text-align:center;padding:8px 0">
                <div style="color:#0284c7;font-size:13px">→</div>
                <div style="font-size:12px;color:#94a3b8">${departureDate}</div>
              </td>
              <td style="text-align:right;padding:8px 0">
                <div style="font-size:28px;font-weight:700;color:#0f172a">${flight.destination.code}</div>
                <div style="font-size:13px;color:#64748b">${flight.destination.city}</div>
                <div style="font-size:14px;font-weight:600;color:#334155;margin-top:4px">${arrivalTime}</div>
              </td>
            </tr>
          </table>

          ${flight.terminal || flight.gate ? `
          <div style="margin-top:12px;padding-top:12px;border-top:1px solid #e2e8f0;font-size:13px;color:#64748b">
            ${flight.terminal ? `Terminal: <strong>${flight.terminal}</strong>` : ''}
            ${flight.terminal && flight.gate ? ' · ' : ''}
            ${flight.gate ? `Gate: <strong>${flight.gate}</strong>` : ''}
          </div>` : ''}
        </div>

        <!-- Passengers -->
        <h3 style="color:#0f172a;font-size:16px;margin:0 0 12px">Passengers</h3>
        <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:24px">
          <thead>
            <tr style="background:#f1f5f9">
              <th style="padding:8px 12px;text-align:left;color:#475569;font-weight:600">#</th>
              <th style="padding:8px 12px;text-align:left;color:#475569;font-weight:600">Name</th>
              <th style="padding:8px 12px;text-align:left;color:#475569;font-weight:600">Passport</th>
              <th style="padding:8px 12px;text-align:left;color:#475569;font-weight:600">Seat</th>
            </tr>
          </thead>
          <tbody>${passengerRows}</tbody>
        </table>

        <!-- Payment Summary -->
        <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:20px;margin-bottom:24px">
          <h3 style="color:#1e40af;font-size:14px;margin:0 0 12px">Payment Summary</h3>
          <table style="width:100%;font-size:14px">
            <tr>
              <td style="color:#475569;padding:4px 0">Aircraft</td>
              <td style="text-align:right;color:#0f172a;font-weight:600;padding:4px 0">${flight.aircraft}</td>
            </tr>
            <tr>
              <td style="color:#475569;padding:4px 0">Seat Class</td>
              <td style="text-align:right;color:#0f172a;font-weight:600;padding:4px 0;text-transform:capitalize">${booking.seatClass}</td>
            </tr>
            <tr>
              <td style="color:#475569;padding:4px 0">Passengers</td>
              <td style="text-align:right;color:#0f172a;font-weight:600;padding:4px 0">${booking.passengers.length}</td>
            </tr>
            <tr>
              <td style="color:#475569;padding:4px 0">Payment Method</td>
              <td style="text-align:right;color:#0f172a;font-weight:600;padding:4px 0">${booking.paymentMethod === 'card' ? 'Credit Card ····' + (booking.cardLast4 || '****') : 'Card'}</td>
            </tr>
            <tr style="border-top:2px solid #bfdbfe">
              <td style="color:#1e40af;padding:8px 0 0;font-weight:700;font-size:16px">Total Paid</td>
              <td style="text-align:right;color:#1e40af;font-weight:700;font-size:20px;padding:8px 0 0">$${booking.totalPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
            </tr>
          </table>
        </div>

        <p style="color:#64748b;font-size:13px;line-height:1.6;margin:0">
          Please arrive at the airport at least 2 hours before departure for domestic flights and 3 hours for international flights.
          Present this booking reference at check-in.
        </p>
      </div>

      <!-- Footer -->
      <div style="background:#f8fafc;padding:24px 32px;text-align:center;border-top:1px solid #e2e8f0">
        <p style="color:#94a3b8;font-size:12px;margin:0">
          SkyTracker Flight Booking · This is an automated confirmation email
        </p>
      </div>
    </div>
  </body>
  </html>`;

  const mailOptions = {
    from: `"SkyTracker" <${config.emailFrom}>`,
    to: booking.contactEmail,
    subject: `Booking Confirmed - ${flight.flightNumber} ${flight.origin.code}→${flight.destination.code} | ${booking.bookingReference}`,
    html,
    attachments: [
      {
        filename: `${booking.bookingReference}.pdf`,
        content: generateBookingPdf({ booking, user, flight }),
        contentType: 'application/pdf',
      },
    ],
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log('Email preview URL:', previewUrl);
    }
    return { messageId: info.messageId, previewUrl: previewUrl || null };
  } catch (error) {
    console.error('Email send error:', error.message);
    return { messageId: null, error: error.message };
  }
};

const sendVerificationEmail = async ({ email, name, verificationUrl }) => {
  if (!transporter) await initTransporter();

  const html = `
  <!DOCTYPE html>
  <html>
  <head><meta charset="utf-8"></head>
  <body style="margin:0;padding:0;background:#f8fafc;font-family:'Segoe UI',Arial,sans-serif">
    <div style="max-width:600px;margin:0 auto;background:#ffffff">
      <div style="background:linear-gradient(135deg,#082032,#11324a);padding:36px;text-align:center">
        <h1 style="color:#ffffff;margin:0;font-size:28px">SkyTracker</h1>
        <p style="color:#dbeafe;margin:10px 0 0;font-size:14px">Verify your email address</p>
      </div>
      <div style="padding:36px 32px">
        <p style="margin:0 0 16px;color:#334155">Hi <strong>${name}</strong>,</p>
        <p style="margin:0 0 22px;color:#475569;line-height:1.7">
          Confirm your email address to activate your account and sign in with a real verified email.
        </p>
        <a href="${verificationUrl}" style="display:inline-block;background:#fbbf24;color:#0f172a;text-decoration:none;font-weight:700;padding:14px 22px;border-radius:14px">
          Verify email
        </a>
        <p style="margin:22px 0 0;color:#64748b;font-size:13px;line-height:1.7">
          If the button does not work, use this link:<br />
          <span style="color:#0369a1;word-break:break-all">${verificationUrl}</span>
        </p>
      </div>
      <div style="background:#f8fafc;padding:24px 32px;text-align:center;border-top:1px solid #e2e8f0">
        <p style="color:#94a3b8;font-size:12px;margin:0">SkyTracker account verification</p>
      </div>
    </div>
  </body>
  </html>`;

  const info = await transporter.sendMail({
    from: `"SkyTracker" <${config.emailFrom}>`,
    to: email,
    subject: 'Verify your SkyTracker account',
    html,
  });

  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) {
    console.log('Verification email preview URL:', previewUrl);
  }

  return { messageId: info.messageId, previewUrl: previewUrl || null };
};

const sendBookingCancellation = async (booking, user, flight) => {
  if (!transporter) await initTransporter();

  const html = `
  <!DOCTYPE html>
  <html>
  <head><meta charset="utf-8"></head>
  <body style="margin:0;padding:0;background:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif">
    <div style="max-width:600px;margin:0 auto;background:#ffffff">
      <div style="background:linear-gradient(135deg,#0284c7,#0369a1);padding:32px;text-align:center">
        <h1 style="color:#fff;margin:0;font-size:28px">✈ SkyTracker</h1>
      </div>
      <div style="background:#fef2f2;border-bottom:2px solid #ef4444;padding:20px 32px;text-align:center">
        <h2 style="color:#991b1b;margin:0;font-size:20px">Booking Cancelled</h2>
        <p style="color:#dc2626;margin:8px 0 0;font-size:14px">Reference: <strong style="font-family:monospace">${booking.bookingReference}</strong></p>
      </div>
      <div style="padding:32px">
        <p style="color:#334155">Hi <strong>${user.name}</strong>,</p>
        <p style="color:#475569;line-height:1.6">Your booking for flight <strong>${flight.flightNumber}</strong> (${flight.origin.code} → ${flight.destination.code}) has been cancelled.</p>
        <p style="color:#475569;line-height:1.6">A refund of <strong>$${booking.totalPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong> will be processed within 5-10 business days.</p>
      </div>
      <div style="background:#f8fafc;padding:24px 32px;text-align:center;border-top:1px solid #e2e8f0">
        <p style="color:#94a3b8;font-size:12px;margin:0">SkyTracker Flight Booking</p>
      </div>
    </div>
  </body>
  </html>`;

  try {
    const info = await transporter.sendMail({
      from: `"SkyTracker" <${config.emailFrom}>`,
      to: booking.contactEmail,
      subject: `Booking Cancelled - ${booking.bookingReference}`,
      html,
    });
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) console.log('Cancellation email preview:', previewUrl);
    return { messageId: info.messageId, previewUrl: previewUrl || null };
  } catch (error) {
    console.error('Email send error:', error.message);
    return { messageId: null, error: error.message };
  }
};

module.exports = { initTransporter, sendBookingConfirmation, sendBookingCancellation, sendVerificationEmail };
