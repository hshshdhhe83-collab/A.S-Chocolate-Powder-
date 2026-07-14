import React, { useRef } from "react";
import { Order } from "../types";
import { BRAND_INFO } from "../data";
import { FileDown, Printer, CheckCircle2, ShieldCheck } from "lucide-react";

interface InvoiceViewProps {
  order: Order;
  onClose?: () => void;
}

export default function InvoiceView({ order, onClose }: InvoiceViewProps) {
  const invoiceRef = useRef<HTMLDivElement | null>(null);

  const handlePrint = () => {
    const printContent = invoiceRef.current?.innerHTML;
    if (!printContent) return;

    const originalContent = document.body.innerHTML;
    
    // Create iframe or simple print window to avoid ruining state
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Invoice - ${order.id}</title>
            <style>
              body { font-family: 'Inter', sans-serif; padding: 40px; color: #1c110a; }
              .header { display: flex; justify-content: space-between; border-bottom: 2px solid #8b5a2b; padding-bottom: 20px; margin-bottom: 30px; }
              .brand { font-size: 24px; font-weight: bold; color: #5c3c1c; }
              .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
              .section-title { font-size: 14px; text-transform: uppercase; color: #8b5a2b; font-weight: bold; border-bottom: 1px solid #e6cba7; padding-bottom: 5px; margin-bottom: 10px; }
              table { width: 100%; border-collapse: collapse; margin-bottom: 40px; }
              th { background-color: #fcf8f2; text-align: left; padding: 12px; font-size: 13px; font-weight: bold; color: #5c3c1c; border-bottom: 2px solid #e6cbab; }
              td { padding: 12px; font-size: 13px; border-bottom: 1px solid #f0e2d0; }
              .totals { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; margin-top: 20px; }
              .total-row { display: flex; justify-content: space-between; width: 280px; font-size: 13px; }
              .total-grand { font-size: 16px; font-weight: bold; color: #8b5a2b; border-top: 2px solid #8b5a2b; padding-top: 8px; margin-top: 8px; }
              .footer { text-align: center; font-size: 11px; color: #666; margin-top: 80px; border-top: 1px dashed #ccc; padding-top: 20px; }
            </style>
          </head>
          <body>
            ${printContent}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    }
  };

  return (
    <div className="bg-stone-900/60 backdrop-blur-md fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white text-stone-900 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        {/* Actions bar */}
        <div className="bg-stone-100 px-6 py-4 border-b border-stone-200 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-amber-700 w-5 h-5" />
            <span className="font-semibold text-stone-800 text-sm">Official Invoice Generated</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              id="btn-print-invoice"
              className="flex items-center gap-2 bg-amber-800 hover:bg-amber-900 text-white px-4 py-2 rounded-lg text-xs font-medium shadow-sm transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="bg-stone-200 hover:bg-stone-300 text-stone-700 px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer"
              >
                Close View
              </button>
            )}
          </div>
        </div>

        {/* Invoice Printable Area */}
        <div ref={invoiceRef} className="p-8 md:p-12 bg-white">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b-2 border-amber-800/20 pb-6 mb-8 gap-4">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-amber-900 font-serif">
                A.S Chocolate Powder RCB
              </h1>
              <p className="text-xs text-stone-500 font-mono tracking-wider uppercase mt-1">
                Luxury Velvet Cocoa Artisans
              </p>
            </div>
            <div className="text-left md:text-right text-xs text-stone-600">
              <p className="font-bold text-stone-800">Owner: {BRAND_INFO.owner}</p>
              <p>Email: {BRAND_INFO.email}</p>
              <p>Phone: {BRAND_INFO.phone}</p>
              <p>UPI ID: {BRAND_INFO.upiId}</p>
            </div>
          </div>

          {/* Meta Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 text-xs">
            <div>
              <h3 className="text-stone-400 font-bold tracking-wider uppercase border-b border-stone-100 pb-1 mb-2">
                ORDER DETAILS
              </h3>
              <p className="text-stone-800 font-mono text-sm font-semibold mb-1">
                Invoice ID: <span className="text-amber-800 font-bold">{order.id}</span>
              </p>
              <p className="text-stone-600">
                Date: {new Date(order.createdAt).toLocaleDateString()}
              </p>
              <p className="text-stone-600">
                Estimated Delivery: {new Date(order.estimatedDelivery).toLocaleDateString()}
              </p>
              <p className="text-stone-600">
                Payment Status:{" "}
                <span className={`font-semibold ${order.paymentStatus === "Paid" ? "text-emerald-600" : "text-amber-600"}`}>
                  {order.paymentStatus}
                </span>
              </p>
              <p className="text-stone-600">
                Status:{" "}
                <span className={`font-semibold text-amber-800 uppercase`}>
                  {order.orderStatus}
                </span>
              </p>
            </div>
            <div>
              <h3 className="text-stone-400 font-bold tracking-wider uppercase border-b border-stone-100 pb-1 mb-2">
                CUSTOMER INVOICING
              </h3>
              <p className="text-stone-800 font-bold text-sm mb-1">{order.customer.name}</p>
              <p className="text-stone-600">Phone: {order.customer.mobile}</p>
              <p className="text-stone-600">Email: {order.customer.email}</p>
              <p className="text-stone-600 mt-1 leading-relaxed">
                {order.customer.address}, {order.customer.city}, {order.customer.state} - {order.customer.pinCode}
              </p>
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-x-auto mb-8">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-amber-900/10">
                  <th className="py-3 px-1 text-stone-500 uppercase tracking-wider font-semibold">Product Description</th>
                  <th className="py-3 px-1 text-stone-500 uppercase tracking-wider font-semibold text-center">Pack Weight</th>
                  <th className="py-3 px-1 text-stone-500 uppercase tracking-wider font-semibold text-center">Qty</th>
                  <th className="py-3 px-1 text-stone-500 uppercase tracking-wider font-semibold text-right">Unit Price</th>
                  <th className="py-3 px-1 text-stone-500 uppercase tracking-wider font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {order.items.map((item, idx) => (
                  <tr key={idx} className="text-stone-700">
                    <td className="py-4 px-1 font-medium text-stone-900">{item.productName}</td>
                    <td className="py-4 px-1 text-center font-mono">{item.selectedWeight}</td>
                    <td className="py-4 px-1 text-center font-semibold">{item.quantity}</td>
                    <td className="py-4 px-1 text-right font-mono">₹{item.price}</td>
                    <td className="py-4 px-1 text-right font-mono font-bold text-stone-900">₹{item.totalPrice}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pricing Totals */}
          <div className="flex flex-col items-end gap-2 text-xs border-t border-stone-100 pt-6">
            <div className="flex justify-between w-64 text-stone-600">
              <span>Items Subtotal:</span>
              <span className="font-mono">₹{order.subtotal}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between w-64 text-emerald-600 font-medium">
                <span>Coupon Discount ({order.couponCode || "Discount"}):</span>
                <span className="font-mono">-₹{order.discount}</span>
              </div>
            )}
            <div className="flex justify-between w-64 text-stone-600">
              <span>GST (18% inclusive):</span>
              <span className="font-mono">₹{order.gst}</span>
            </div>
            <div className="flex justify-between w-64 text-stone-600">
              <span>Delivery Charges:</span>
              <span className="font-mono">
                {order.shipping === 0 ? "FREE" : `₹${order.shipping}`}
              </span>
            </div>
            <div className="flex justify-between w-64 text-base font-bold text-amber-900 border-t border-amber-900/20 pt-3 mt-1">
              <span>Total Amount:</span>
              <span className="font-mono text-lg">₹{order.total}</span>
            </div>
          </div>

          {/* Payment & Message Footer */}
          <div className="mt-12 bg-stone-50 rounded-xl p-4 border border-stone-100 flex flex-col md:flex-row justify-between items-center gap-4 text-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="text-emerald-500 w-5 h-5 flex-shrink-0" />
              <div>
                <p className="font-bold text-stone-800">Payment Confirmed via {order.paymentMethod}</p>
                <p className="text-stone-500">Receipt generated on {new Date().toLocaleDateString()}</p>
              </div>
            </div>
            <div className="text-center md:text-right">
              <p className="font-serif italic text-amber-800 font-semibold">Thank you for your support!</p>
              <p className="text-stone-500 text-[10px]">Aashish Sharma, A.S Chocolate Powder RCB</p>
            </div>
          </div>
          
          <div className="text-center text-[10px] text-stone-400 mt-8 border-t border-stone-100 pt-4">
            This is a computer-generated invoice and requires no physical signature. For customer care, call {BRAND_INFO.phone}.
          </div>
        </div>

      </div>
    </div>
  );
}
