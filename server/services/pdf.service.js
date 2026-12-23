import PDFDocument from 'pdfkit';
import { formatCurrency } from '../utils/formatCurrency.js';

const day = (d) => new Date(d).toISOString().slice(0, 10);

export function renderInvoicePdf(invoice, business, customer) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const money = (v) => formatCurrency(v, invoice.currency);
    const a = customer.address || {};

    doc.font('Helvetica-Bold').fontSize(20).text(business.name);
    doc.font('Helvetica').fontSize(10).fillColor('#555');
    [business.address, business.email, business.phone, business.taxId && `Tax ID: ${business.taxId}`]
      .filter(Boolean).forEach((line) => doc.text(line));

    doc.moveDown(1.5).fillColor('#000').font('Helvetica-Bold').fontSize(14).text(`Invoice ${invoice.number}`);
    doc.font('Helvetica').fontSize(10)
      .text(`Status: ${invoice.status.toUpperCase()}`)
      .text(`Issued: ${day(invoice.issueDate)}    Due: ${day(invoice.dueDate)}`);
    if (invoice.periodStart) doc.text(`Service period: ${day(invoice.periodStart)} to ${day(invoice.periodEnd)}`);

    doc.moveDown().font('Helvetica-Bold').text('Bill to');
    doc.font('Helvetica');
    [customer.name, customer.company, customer.email, a.line1, [a.city, a.state, a.postalCode].filter(Boolean).join(', '), a.country]
      .filter(Boolean).forEach((line) => doc.text(line));

    const row = (cells, bold = false) => {
      if (doc.y > 740) doc.addPage();
      const y = doc.y;
      doc.font(bold ? 'Helvetica-Bold' : 'Helvetica');
      doc.text(cells[0], 50, y, { width: 240 });
      const bottom = doc.y;
      doc.text(cells[1], 300, y, { width: 40, align: 'right' });
      doc.text(cells[2], 350, y, { width: 90, align: 'right' });
      doc.text(cells[3], 450, y, { width: 95, align: 'right' });
      doc.y = Math.max(bottom, doc.y) + 6;
    };

    doc.moveDown(1.5);
    row(['Description', 'Qty', 'Unit price', 'Amount'], true);
    doc.moveTo(50, doc.y - 3).lineTo(545, doc.y - 3).strokeColor('#ccc').stroke();
    invoice.lineItems.forEach((i) => row([i.description, String(i.quantity), money(i.unitAmount), money(i.amount)]));
    doc.moveDown();
    row(['', '', 'Subtotal', money(invoice.subtotal)]);
    if (invoice.discount) row(['', '', 'Discount', `-${money(invoice.discount)}`]);
    if (invoice.tax) row(['', '', 'Tax', money(invoice.tax)]);
    row(['', '', 'Total', money(invoice.total)], true);
    doc.end();
  });
}
