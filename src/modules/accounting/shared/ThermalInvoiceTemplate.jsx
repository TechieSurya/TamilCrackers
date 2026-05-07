import React, { useEffect, useRef } from "react";

export default function ThermalInvoiceTemplate({ invoice, onClose }) {
  const printRef = useRef();

  useEffect(() => {
    if (invoice) {
      const printContent = printRef.current;
      const WindowPrint = window.open("", "", "width=400,height=600");
      WindowPrint.document.write(`
        <html>
          <head>
            <title>Invoice - ${invoice.invoice_number}</title>
            <style>
              @page { size: 58mm auto; margin: 0; }
              body {
                margin: 0;
                padding: 0;
                font-family: 'Courier New', monospace;
                font-size: 11px;
                width: 58mm;
              }
              .center { text-align: center; }
              .line { border-top: 1px dashed #000; margin: 4px 0; }
              .title { font-size: 14px; font-weight: bold; }
              .items { width: 100%; border-collapse: collapse; margin-top: 6px; }
              .items th, .items td {
                text-align: left;
                padding: 2px 0;
              }
              .totals {
                border-top: 1px dashed #000;
                margin-top: 6px;
                padding-top: 4px;
                font-size: 12px;
              }
            </style>
          </head>
          <body>${printContent.innerHTML}</body>
        </html>
      `);
      WindowPrint.document.close();
      WindowPrint.focus();
      WindowPrint.print();
      setTimeout(() => {
        WindowPrint.close();
        onClose?.();
      }, 800);
    }
  }, [invoice]);

  if (!invoice) return null;

  const formatCurrency = (amt) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amt);

  return (
    <div ref={printRef}>
      <div className="center">
        <div className="title">தமிழ் கிராக்கர்ஸ்</div>
        <div>வெள்ளப்பள்ளம்</div>
        <div>GSTIN: 33XXXXXXXZ5</div>
        <div className="line"></div>
      </div>

      <div>
        <b>Invoice:</b> {invoice.invoice_number}<br />
        <b>Date:</b> {new Date(invoice.invoice_date).toLocaleDateString("en-IN")}<br />
        <b>Customer:</b> {invoice.customer_name}<br />
        <b>Phone:</b> {invoice.customer_phone}<br />
        <b>Address:</b> {invoice.customer_address}<br />
      </div>

      <table className="items">
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th style={{ textAlign: "right" }}>Amt</th>
          </tr>
        </thead>
        <tbody>
          {(invoice.items || []).map((it, idx) => (
            <tr key={idx}>
              <td>{it.description}</td>
              <td>{it.quantity}</td>
              <td style={{ textAlign: "right" }}>{formatCurrency(it.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="totals">
        <div><b>Subtotal:</b> {formatCurrency(invoice.subtotal)}</div>
        <div><b>Discount:</b> -{formatCurrency(invoice.discounted_value)}</div>
        <div><b>Total:</b> {formatCurrency(invoice.total_amount)}</div>
      </div>

      <div className="center line"></div>
      <div className="center">
        Thank You! Visit Again!
      </div>
    </div>
  );
}
