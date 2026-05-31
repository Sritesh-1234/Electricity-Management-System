/** Trigger a file download in the browser from a Blob. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

/** Build a plain-text receipt/invoice fallback when PDF API is unavailable. */
export function buildTextDocumentFallback(title: string, lines: string[]): Blob {
  const body = [title, '='.repeat(title.length), '', ...lines, '', '— Voltix'].join('\n');
  return new Blob([body], { type: 'text/plain;charset=utf-8' });
}

export interface BillPdfDocumentData {
  billId: string;
  consumerNumber: string;
  customerName: string;
  customerId: string;
  billingPeriod: string;
  billDate: string;
  dueDate: string;
  disconnectionDate: string;
  billAmount: number;
  lateFee: number;
  totalAmount: number;
  paymentStatus: string;
  taxBreakdown?: { label: string; amount: number }[];
}

/** Styled HTML bill document — open in browser or print to PDF when API is unavailable. */
export function buildBillHtmlDocument(data: BillPdfDocumentData): Blob {
  const taxRows =
    data.taxBreakdown
      ?.map(
        (line) =>
          `<tr><td>${escapeHtml(line.label)}</td><td class="amount">₹${line.amount.toFixed(2)}</td></tr>`,
      )
      .join('') ?? '';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Voltix Bill — ${escapeHtml(data.billId)}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', system-ui, sans-serif; background: #f4f0ff; color: #1e1b2e; padding: 2rem; }
    .sheet { max-width: 720px; margin: 0 auto; background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 12px 40px rgba(91, 33, 182, 0.15); }
    .header { background: linear-gradient(135deg, #5b21b6 0%, #7c3aed 100%); color: #fff; padding: 2rem 2.5rem; }
    .header h1 { font-size: 1.75rem; font-weight: 800; letter-spacing: -0.02em; }
    .header p { margin-top: 0.35rem; opacity: 0.9; font-size: 0.9rem; }
    .badge { display: inline-block; margin-top: 1rem; padding: 0.35rem 0.85rem; background: rgba(255,255,255,0.2); border-radius: 999px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; }
    .body { padding: 2rem 2.5rem; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem 2rem; margin-bottom: 2rem; }
    .field label { display: block; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280; margin-bottom: 0.25rem; }
    .field span { font-size: 0.95rem; font-weight: 600; color: #111827; }
    .field .mono { font-family: ui-monospace, monospace; color: #5b21b6; }
    table { width: 100%; border-collapse: collapse; margin-top: 0.5rem; }
    th, td { padding: 0.65rem 0; border-bottom: 1px solid #e5e7eb; text-align: left; font-size: 0.9rem; }
    th { color: #6b7280; font-weight: 600; font-size: 0.75rem; text-transform: uppercase; }
    td.amount { text-align: right; font-weight: 600; font-variant-numeric: tabular-nums; }
    .total-row td { border-bottom: none; padding-top: 1rem; font-size: 1.1rem; font-weight: 800; color: #5b21b6; }
    .footer { padding: 1.25rem 2.5rem 2rem; font-size: 0.8rem; color: #6b7280; border-top: 1px solid #e5e7eb; }
    @media print { body { background: #fff; padding: 0; } .sheet { box-shadow: none; } }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <h1>Voltix Electricity Bill</h1>
      <p>Official billing statement</p>
      <span class="badge">${escapeHtml(data.paymentStatus)}</span>
    </div>
    <div class="body">
      <div class="grid">
        <div class="field"><label>Bill ID</label><span class="mono">${escapeHtml(data.billId)}</span></div>
        <div class="field"><label>Billing Period</label><span>${escapeHtml(data.billingPeriod)}</span></div>
        <div class="field"><label>Consumer Number</label><span class="mono">${escapeHtml(data.consumerNumber)}</span></div>
        <div class="field"><label>Customer</label><span>${escapeHtml(data.customerName)} (${escapeHtml(data.customerId)})</span></div>
        <div class="field"><label>Bill Date</label><span>${escapeHtml(data.billDate)}</span></div>
        <div class="field"><label>Due Date</label><span>${escapeHtml(data.dueDate)}</span></div>
        <div class="field"><label>Disconnection Date</label><span>${escapeHtml(data.disconnectionDate)}</span></div>
      </div>
      <table>
        <thead><tr><th>Description</th><th style="text-align:right">Amount (₹)</th></tr></thead>
        <tbody>
          <tr><td>Energy charges</td><td class="amount">${data.billAmount.toFixed(2)}</td></tr>
          ${taxRows}
          <tr><td>Late fee</td><td class="amount">${data.lateFee.toFixed(2)}</td></tr>
          <tr class="total-row"><td>Total payable</td><td class="amount">₹${data.totalAmount.toFixed(2)}</td></tr>
        </tbody>
      </table>
    </div>
    <div class="footer">Generated by Voltix · Use your browser Print → Save as PDF for a PDF copy.</div>
  </div>
</body>
</html>`;

  return new Blob([html], { type: 'text/html;charset=utf-8' });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
