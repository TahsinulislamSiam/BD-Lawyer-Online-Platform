/**
 * Booking receipt → PDF.
 *
 * jsPDF is loaded on demand (dynamic import) so it never lands in the
 * initial bundle. Everything here is text only — no images, no fonts.
 */

const PAGE_W = 595.28; // A4 @ 72dpi
const PAGE_H = 841.89;
const M = 48; // margin
const LABEL_W = 150;

const ink = [15, 23, 36];
const muted = [92, 104, 117];
const gold = [169, 127, 61];
const line = [225, 229, 235];

const bdt = (value) => `BDT ${Number(value ?? 0).toLocaleString('en-US')}`;

const prettyDate = (iso) =>
  iso
    ? new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '—';

export async function downloadReceipt(booking) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a4', compress: true });

  const setColor = (rgb) => doc.setTextColor(rgb[0], rgb[1], rgb[2]);

  /* ------------------------------- header -------------------------------- */
  doc.setFillColor(...ink);
  doc.rect(0, 0, PAGE_W, 104, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(255, 255, 255);
  doc.text('Law.BD', M, 46);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(196, 204, 216);
  doc.text('LAWYERS ONLINE · BOOKING RECEIPT', M, 64, { charSpace: 1.1 });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.text(`Ref ${booking.id}`, PAGE_W - M, 44, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(196, 204, 216);
  doc.text(
    new Date(booking.createdAt ?? Date.now()).toLocaleString('en-GB'),
    PAGE_W - M,
    62,
    { align: 'right' },
  );

  /* ------------------------------ helpers -------------------------------- */
  let y = 146;

  const sectionTitle = (title) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    setColor(gold);
    doc.text(title.toUpperCase(), M, y, { charSpace: 1.1 });
    y += 14;
    doc.setDrawColor(...line);
    doc.setLineWidth(0.8);
    doc.line(M, y, PAGE_W - M, y);
    y += 18;
  };

  const row = (label, value) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    setColor(muted);
    doc.text(String(label), M, y);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    setColor(ink);
    const lines = doc.splitTextToSize(String(value ?? '—'), PAGE_W - M * 2 - LABEL_W);
    doc.text(lines, M + LABEL_W, y);
    y += Math.max(lines.length * 13, 18);
  };

  /* ----------------------------- consultation ---------------------------- */
  sectionTitle('Consultation');
  row('Lawyer', booking.lawyerName);
  row('Speciality', booking.speciality);
  row('Date', prettyDate(booking.date));
  row('Time', booking.time);

  y += 8;

  /* ------------------------------- client -------------------------------- */
  sectionTitle('Your details');
  row('Name', booking.name);
  row('Phone', booking.phone);
  row('NID number', booking.nid);
  row('Address', booking.address);
  if (booking.note) row('Case note', booking.note);

  y += 6;

  /* ------------------------------ payment -------------------------------- */
  sectionTitle('Payment');

  const advance = Number(booking.advance ?? 0);
  const fee = Number(booking.fee ?? 0);
  const balance = Number(booking.balance ?? fee - advance);

  doc.setFillColor(247, 246, 241);
  doc.setDrawColor(...line);
  doc.roundedRect(M, y - 12, PAGE_W - M * 2, 96, 8, 8, 'FD');

  const panelRow = (label, value, offset, bold = false, color = ink) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(bold ? 11 : 10);
    setColor(muted);
    doc.text(label, M + 18, y + offset);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(bold ? 12 : 10);
    setColor(color);
    doc.text(value, PAGE_W - M - 18, y + offset, { align: 'right' });
  };

  panelRow('Consultation fee', bdt(fee), 10);
  panelRow('Advance paid (25%)', bdt(advance), 34, true, gold);
  panelRow('Balance due at meeting', bdt(balance), 58);

  y += 108;

  row('Paid with', booking.paymentMethod);
  row('Transaction', booking.paymentRef);
  row('Paid on', booking.paidAt ? new Date(booking.paidAt).toLocaleString('en-GB') : prettyDate(booking.date));

  y += 10;

  /* ------------------------- stamp + footer ------------------------------ */
  doc.setFillColor(233, 246, 241);
  doc.setDrawColor(15, 122, 95);
  doc.roundedRect(M, y, 150, 34, 6, 6, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 122, 95);
  doc.text('ADVANCE RECEIVED', M + 75, y + 21, { align: 'center' });

  y += 56;

  sectionTitle('What to bring');
  [
    'Original National ID card',
    'This receipt, or the reference code above',
    'Any relevant papers: notices, agreements or correspondence',
  ].forEach((item) => {
    doc.setFillColor(...gold);
    doc.circle(M + 3, y - 3, 2, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    setColor(ink);
    doc.text(item, M + 14, y);
    y += 18;
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setColor(muted);
  doc.text(
    'Demo receipt: this document is generated in the browser and no real payment was processed.',
    M,
    PAGE_H - 56,
  );
  doc.text(
    'Please bring your National ID and this reference to the consultation.',
    M,
    PAGE_H - 44,
  );
  doc.setDrawColor(...line);
  doc.line(M, PAGE_H - 66, PAGE_W - M, PAGE_H - 66);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setColor(ink);
  doc.text('lawbd.example', PAGE_W - M, PAGE_H - 44, { align: 'right' });

  doc.save(`LawBD-booking-${booking.id}.pdf`);
}
