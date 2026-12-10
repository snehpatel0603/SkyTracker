const escapePdfText = (value) =>
  String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');

const color = (hex) => {
  const normalized = hex.replace('#', '');
  const red = parseInt(normalized.slice(0, 2), 16) / 255;
  const green = parseInt(normalized.slice(2, 4), 16) / 255;
  const blue = parseInt(normalized.slice(4, 6), 16) / 255;
  return `${red.toFixed(3)} ${green.toFixed(3)} ${blue.toFixed(3)}`;
};

const line = (commands, x1, y1, x2, y2, strokeHex = '#e2e8f0', width = 1) => {
  commands.push(`${width} w`);
  commands.push(`${color(strokeHex)} RG`);
  commands.push(`${x1} ${y1} m ${x2} ${y2} l S`);
};

const fillRect = (commands, x, y, width, height, fillHex) => {
  commands.push(`${color(fillHex)} rg`);
  commands.push(`${x} ${y} ${width} ${height} re f`);
};

const strokeRect = (commands, x, y, width, height, strokeHex, lineWidth = 1) => {
  commands.push(`${lineWidth} w`);
  commands.push(`${color(strokeHex)} RG`);
  commands.push(`${x} ${y} ${width} ${height} re S`);
};

const drawText = (commands, text, x, y, {
  font = 'F1',
  size = 12,
  fill = '#0f172a',
} = {}) => {
  commands.push('BT');
  commands.push(`/${font} ${size} Tf`);
  commands.push(`${color(fill)} rg`);
  commands.push(`1 0 0 1 ${x} ${y} Tm`);
  commands.push(`(${escapePdfText(text)}) Tj`);
  commands.push('ET');
};

const buildPdf = (commands) => {
  const content = commands.join('\n');
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj',
    '2 0 obj\n<< /Type /Pages /Count 1 /Kids [3 0 R] >>\nendobj',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj',
    `6 0 obj\n<< /Length ${Buffer.byteLength(content, 'utf8')} >>\nstream\n${content}\nendstream\nendobj`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];

  objects.forEach((object) => {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += `${object}\n`;
  });

  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return Buffer.from(pdf, 'utf8');
};

const formatDateTime = (value) =>
  new Date(value).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

const formatMoney = (value) =>
  `$${Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const generateBookingPdf = ({ booking, user, flight }) => {
  const commands = [];
  const departureLabel = formatDateTime(flight.departureTime);
  const arrivalLabel = formatDateTime(flight.arrivalTime);

  fillRect(commands, 0, 0, 612, 792, '#f8fafc');
  fillRect(commands, 36, 694, 540, 62, '#0284c7');
  drawText(commands, 'SkyTracker', 56, 728, { font: 'F2', size: 26, fill: '#ffffff' });
  drawText(commands, 'Booking Confirmation', 56, 706, { size: 12, fill: '#dbeafe' });
  drawText(commands, booking.bookingReference, 448, 716, { font: 'F2', size: 15, fill: '#ffffff' });

  fillRect(commands, 36, 632, 540, 44, '#f0fdf4');
  strokeRect(commands, 36, 632, 540, 44, '#22c55e');
  drawText(commands, 'Booking confirmed and itinerary attached', 56, 650, { font: 'F2', size: 15, fill: '#166534' });
  drawText(commands, `Passenger contact: ${booking.contactEmail}`, 56, 636, { size: 10, fill: '#15803d' });

  fillRect(commands, 36, 456, 540, 156, '#ffffff');
  strokeRect(commands, 36, 456, 540, 156, '#e2e8f0');
  drawText(commands, `${flight.airline}  -  ${flight.flightNumber}`, 56, 586, { font: 'F2', size: 16, fill: '#0f172a' });
  drawText(commands, 'Flight summary', 56, 567, { size: 11, fill: '#64748b' });

  drawText(commands, flight.origin.code, 56, 528, { font: 'F2', size: 30, fill: '#0f172a' });
  drawText(commands, flight.origin.city, 56, 510, { size: 12, fill: '#475569' });
  drawText(commands, departureLabel, 56, 492, { size: 10, fill: '#334155' });

  drawText(commands, 'NONSTOP', 270, 528, { font: 'F2', size: 11, fill: '#0284c7' });
  line(commands, 228, 520, 384, 520, '#93c5fd', 1.4);
  drawText(commands, `Aircraft: ${flight.aircraft}`, 228, 498, { size: 10, fill: '#475569' });
  drawText(commands, `Terminal ${flight.terminal || 'TBD'}  -  Gate ${flight.gate || 'TBD'}`, 228, 482, { size: 10, fill: '#475569' });

  drawText(commands, flight.destination.code, 458, 528, { font: 'F2', size: 30, fill: '#0f172a' });
  drawText(commands, flight.destination.city, 458, 510, { size: 12, fill: '#475569' });
  drawText(commands, arrivalLabel, 404, 492, { size: 10, fill: '#334155' });

  fillRect(commands, 36, 352, 260, 84, '#eff6ff');
  strokeRect(commands, 36, 352, 260, 84, '#bfdbfe');
  drawText(commands, 'Traveler details', 56, 414, { font: 'F2', size: 14, fill: '#1e3a8a' });
  drawText(commands, `Account holder: ${user.name}`, 56, 394, { size: 11, fill: '#334155' });
  drawText(commands, `Seat class: ${booking.seatClass}`, 56, 378, { size: 11, fill: '#334155' });
  drawText(commands, `Passengers: ${booking.passengers.length}`, 56, 362, { size: 11, fill: '#334155' });

  fillRect(commands, 316, 352, 260, 84, '#fff7ed');
  strokeRect(commands, 316, 352, 260, 84, '#fdba74');
  drawText(commands, 'Payment summary', 336, 414, { font: 'F2', size: 14, fill: '#9a3412' });
  drawText(commands, `Method: ${booking.paymentMethod === 'card' ? `Card ending ${booking.cardLast4 || '****'}` : booking.paymentMethod}`, 336, 394, { size: 11, fill: '#7c2d12' });
  drawText(commands, `Booking status: ${booking.status}`, 336, 378, { size: 11, fill: '#7c2d12' });
  drawText(commands, `Total paid: ${formatMoney(booking.totalPrice)}`, 336, 362, { font: 'F2', size: 12, fill: '#7c2d12' });
  drawText(
    commands,
    `Baggage: ${(booking.baggage?.cabinBags ?? 1)} cabin / ${(booking.baggage?.checkedBags ?? 0)} checked${booking.baggage?.priorityBoarding ? ' / priority' : ''}`,
    56,
    346,
    { size: 10, fill: '#334155' }
  );

  fillRect(commands, 36, 104, 540, 224, '#ffffff');
  strokeRect(commands, 36, 104, 540, 224, '#e2e8f0');
  drawText(commands, 'Passenger manifest', 56, 304, { font: 'F2', size: 15, fill: '#0f172a' });

  fillRect(commands, 56, 274, 500, 22, '#f1f5f9');
  drawText(commands, '#', 68, 281, { font: 'F2', size: 10, fill: '#475569' });
  drawText(commands, 'Name', 100, 281, { font: 'F2', size: 10, fill: '#475569' });
  drawText(commands, 'Passport', 292, 281, { font: 'F2', size: 10, fill: '#475569' });
  drawText(commands, 'Seat', 476, 281, { font: 'F2', size: 10, fill: '#475569' });

  booking.passengers.slice(0, 7).forEach((passenger, index) => {
    const rowY = 250 - index * 24;
    line(commands, 56, rowY - 6, 556, rowY - 6, '#e2e8f0', 0.8);
    drawText(commands, String(index + 1), 68, rowY, { size: 10, fill: '#0f172a' });
    drawText(commands, passenger.name, 100, rowY, { size: 10, fill: '#0f172a' });
    drawText(commands, passenger.passportNumber, 292, rowY, { size: 10, fill: '#334155' });
    drawText(commands, passenger.seatNumber, 476, rowY, { font: 'F2', size: 10, fill: '#0284c7' });
  });

  fillRect(commands, 36, 52, 540, 34, '#0f172a');
  drawText(commands, 'Please arrive early and keep this itinerary available for check-in.', 56, 64, { size: 10, fill: '#cbd5e1' });

  return buildPdf(commands);
};

module.exports = { generateBookingPdf };
