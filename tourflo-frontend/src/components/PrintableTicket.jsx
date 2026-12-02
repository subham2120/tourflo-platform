import React, { useEffect, useMemo, useState } from 'react';
import { Download, Eye, X } from 'lucide-react';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

const TICKET_WIDTH_MM = 105;
const TICKET_HEIGHT_MM = 74;

const formatTravelDate = (value) => {
  if (!value) return '--';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const fitText = (doc, value, maxWidth, startSize = 8, minSize = 5.5) => {
  const text = String(value ?? '--');
  let size = startSize;
  doc.setFontSize(size);
  while (doc.getTextWidth(text) > maxWidth && size > minSize) {
    size -= 0.25;
    doc.setFontSize(size);
  }
  return text;
};

const shortPaymentId = (value) => {
  if (!value) return 'Not available';
  return value.length > 18 ? `...${value.slice(-14)}` : value;
};

export default function PrintableTicket({ booking }) {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [downloading, setDownloading] = useState(false);

  const route = booking?.tourRoute || {};
  const bookingId = booking?.id ?? booking?.bookingId ?? 'NA';
  const ticketNumber = `TF-${String(bookingId).padStart(6, '0')}`;
  const travelDate = booking?.travelDate || '';
  const amount = Number(
    booking?.amountPaid ?? booking?.bookingAmount ?? booking?.finalFare ?? route?.farePerSeat ?? 0
  );
  const isPaid = booking?.paymentStatus === 'CAPTURED';
  const isCancelled = booking?.status === 'CANCELLED';
  const statusLabel = isCancelled ? 'CANCELLED' : isPaid ? 'PAID · CONFIRMED' : (booking?.status || 'PENDING');
  const qrValue = useMemo(
    () => `TOURFLO|BOOKING:${bookingId}|SEAT:${booking?.seatNumber || ''}|DATE:${travelDate}`,
    [bookingId, booking?.seatNumber, travelDate]
  );

  useEffect(() => {
    if (!isPreviewOpen) return undefined;
    let active = true;
    QRCode.toDataURL(qrValue, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 240,
      color: { dark: '#0b1f3a', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch((error) => console.error('Ticket QR generation failed:', error));

    return () => {
      active = false;
    };
  }, [isPreviewOpen, qrValue]);

  useEffect(() => {
    if (!isPreviewOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setIsPreviewOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPreviewOpen]);

  const downloadPdf = async () => {
    if (bookingId === 'NA') {
      window.alert('Booking ID nahi mila. Ticket download nahi ho sakta.');
      return;
    }

    setDownloading(true);
    try {
      const qr = await QRCode.toDataURL(qrValue, {
        errorCorrectionLevel: 'M',
        margin: 1,
        width: 320,
        color: { dark: '#0b1f3a', light: '#ffffff' },
      });

      // Custom PDF page equals the ticket itself (105 x 74 mm), not A4.
      const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [TICKET_WIDTH_MM, TICKET_HEIGHT_MM], compress: true });
      const pageW = TICKET_WIDTH_MM;

      // Border and header
      doc.setDrawColor(213, 221, 231);
      doc.setLineWidth(0.35);
      doc.roundedRect(0.8, 0.8, pageW - 1.6, TICKET_HEIGHT_MM - 1.6, 2, 2, 'S');
      doc.setFillColor(11, 31, 58);
      doc.roundedRect(1, 1, pageW - 2, 13, 2, 2, 'F');
      doc.rect(1, 10, pageW - 2, 4, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.text('tourflo', 5, 8.5);
      doc.setFontSize(6.2);
      doc.setFont('helvetica', 'normal');
      doc.text('AC BUS E-TICKET', 5.2, 12);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.5);
      doc.text(statusLabel, 100, 8.5, { align: 'right' });

      // Booking reference + route
      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.2);
      doc.text(`BOOKING ID  ${ticketNumber}`, 5, 18.2);

      const routeText = `${route?.pickupCity || 'Pickup'}  >  ${route?.destinationCity || 'Destination'}`;
      doc.setTextColor(11, 31, 58);
      doc.setFont('helvetica', 'bold');
      fitText(doc, routeText, 94, 11, 7);
      doc.text(routeText, 5, 25.2);

      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.1);
      const routeName = String(route?.tourTitle || 'Tourflo AC Coach');
      doc.text(doc.splitTextToSize(routeName, 94).slice(0, 1), 5, 29.2);

      // Detail grid
      const drawField = (label, value, x, y, maxWidth = 37) => {
        doc.setTextColor(135, 147, 162);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(5.3);
        doc.text(label.toUpperCase(), x, y);
        doc.setTextColor(23, 43, 70);
        doc.setFont('helvetica', 'bold');
        fitText(doc, value, maxWidth, 7.2, 5.2);
        doc.text(String(value ?? '--'), x, y + 3.6);
      };

      drawField('Passenger', booking?.passengerName || 'Passenger', 5, 35, 38);
      drawField('Travel date', formatTravelDate(travelDate), 48, 35, 31);
      drawField('Boarding', booking?.selectedBoardingPoint || '--', 5, 44, 38);
      drawField('Departure', route?.departureTime || '--', 48, 44, 31);
      drawField('Seat', booking?.seatNumber || '--', 5, 53, 38);
      drawField('Bus', route?.coachType || 'AC Coach', 48, 53, 31);

      // QR
      doc.addImage(qr, 'PNG', 82, 34, 17, 17);
      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(5.2);
      doc.text('BOOKING QR', 90.5, 53, { align: 'center' });

      // Payment strip + footer
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.25);
      doc.line(5, 58, 100, 58);
      doc.setTextColor(135, 147, 162);
      doc.setFontSize(5.2);
      doc.text(isPaid ? 'TOTAL PAID' : 'TOTAL AMOUNT', 5, 62);
      doc.setTextColor(11, 31, 58);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.text(`Rs. ${amount.toFixed(2)}`, 5, 69);
      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(5.1);
      doc.text(`Payment: ${booking?.paymentStatus || 'Not recorded'}`, 48, 62);
      doc.text(`Ref: ${shortPaymentId(booking?.razorpayPaymentId)}`, 48, 67);
      doc.setFontSize(4.8);
      doc.text('Please arrive 10 minutes before departure · Tourflo', 100, 72, { align: 'right' });

      doc.save(`Tourflo-Ticket-${ticketNumber}.pdf`);
    } catch (error) {
      console.error('Ticket PDF download failed:', error);
      window.alert('Ticket PDF download nahi ho paaya. Please dobara try karein.');
    } finally {
      setDownloading(false);
    }
  };

  if (!booking) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsPreviewOpen(true)}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-3 py-3 text-xs font-extrabold text-slate-950 transition hover:bg-amber-300"
      >
        <Eye size={14} />
        View Ticket
      </button>

      {isPreviewOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-3 sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsPreviewOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Tourflo ticket preview"
            className="w-full max-w-3xl rounded-2xl bg-white p-3 shadow-2xl sm:p-5"
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">Your Tourflo Ticket</h2>
                <p className="text-xs text-slate-500">Preview before downloading</p>
              </div>
              <button
                type="button"
                onClick={() => setIsPreviewOpen(false)}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                aria-label="Close ticket preview"
              >
                <X size={20} />
              </button>
            </div>

            {/* Preview ratio matches the downloaded ticket PDF: 105 x 74 mm. */}
            <div
              className="mx-auto overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
              style={{ width: 'min(100%, 700px)', aspectRatio: '105 / 74' }}
            >
              <div className="flex h-full flex-col text-[#0B1F3A]" style={{ padding: '3.6%', fontFamily: 'Arial, sans-serif' }}>
                <div className="-mx-[3.9%] -mt-[3.9%] flex items-start justify-between bg-[#0B1F3A] px-[4%] py-[2.2%] text-white">
                  <div>
                    <div className="text-xl font-black leading-none sm:text-2xl">tourflo<span className="text-amber-400">.</span></div>
                    <div className="mt-1 text-[8px] font-bold tracking-[1.5px] text-slate-300 sm:text-[10px]">AC BUS E-TICKET</div>
                  </div>
                  <span className={`rounded-full px-2 py-1 text-[8px] font-extrabold sm:text-[10px] ${isCancelled ? 'bg-rose-100 text-rose-700' : isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                    {statusLabel}
                  </span>
                </div>

                <div className="mt-[2.2%] flex items-center justify-between border-b border-dashed border-slate-300 pb-[1.6%] text-[8px] font-bold tracking-wide text-slate-500 sm:text-[10px]">
                  <span>BOOKING ID</span>
                  <strong className="text-slate-900">{ticketNumber}</strong>
                </div>

                <div className="mt-[1.8%] truncate text-[clamp(12px,2vw,20px)] font-black leading-tight">
                  {route?.pickupCity || 'Pickup'} <span className="text-amber-500">→</span> {route?.destinationCity || 'Destination'}
                </div>
                <div className="truncate text-[8px] text-slate-500 sm:text-[10px]">{route?.tourTitle || 'Tourflo AC Coach'}</div>

                <div className="mt-[2%] grid min-h-0 flex-1 grid-cols-[1fr_1fr_22%] gap-x-[3%] gap-y-[2%]">
                  <div className="min-w-0"><small className="block text-[7px] font-bold tracking-wide text-slate-400 sm:text-[9px]">PASSENGER</small><strong className="block truncate text-[9px] sm:text-[12px]">{booking?.passengerName || '--'}</strong></div>
                  <div className="min-w-0"><small className="block text-[7px] font-bold tracking-wide text-slate-400 sm:text-[9px]">TRAVEL DATE</small><strong className="block truncate text-[9px] sm:text-[12px]">{formatTravelDate(travelDate)}</strong></div>
                  <div className="row-span-3 flex flex-col items-center justify-center">
                    {qrDataUrl ? <img src={qrDataUrl} alt="Ticket booking QR" className="aspect-square w-full max-w-[70px] object-contain" /> : <div className="aspect-square w-full max-w-[70px] animate-pulse rounded bg-slate-100" />}
                    <small className="mt-1 text-[6px] font-bold tracking-wide text-slate-400 sm:text-[8px]">BOOKING QR</small>
                  </div>
                  <div className="min-w-0"><small className="block text-[7px] font-bold tracking-wide text-slate-400 sm:text-[9px]">BOARDING</small><strong className="block truncate text-[9px] sm:text-[12px]">{booking?.selectedBoardingPoint || '--'}</strong></div>
                  <div className="min-w-0"><small className="block text-[7px] font-bold tracking-wide text-slate-400 sm:text-[9px]">DEPARTURE</small><strong className="block truncate text-[9px] sm:text-[12px]">{route?.departureTime || '--'}</strong></div>
                  <div className="min-w-0"><small className="block text-[7px] font-bold tracking-wide text-slate-400 sm:text-[9px]">SEAT</small><strong className="block text-[11px] font-black text-amber-700 sm:text-[14px]">{booking?.seatNumber || '--'}</strong></div>
                  <div className="min-w-0"><small className="block text-[7px] font-bold tracking-wide text-slate-400 sm:text-[9px]">BUS</small><strong className="block truncate text-[9px] sm:text-[12px]">{route?.coachType || 'AC Coach'}</strong></div>
                </div>

                <div className="mt-[1.8%] flex items-end justify-between border-t border-slate-200 pt-[1.5%]">
                  <div>
                    <small className="block text-[7px] font-bold tracking-wide text-slate-400 sm:text-[9px]">{isPaid ? 'TOTAL PAID' : 'TOTAL AMOUNT'}</small>
                    <strong className="block text-[14px] font-black sm:text-[19px]">₹{amount.toFixed(2)}</strong>
                  </div>
                  <div className="max-w-[55%] text-right">
                    <small className="block text-[7px] text-slate-400 sm:text-[9px]">PAYMENT STATUS</small>
                    <strong className="block truncate text-[8px] sm:text-[11px]">{booking?.paymentStatus || 'Not recorded'}</strong>
                    <small className="block truncate text-[6px] text-slate-400 sm:text-[8px]">{shortPaymentId(booking?.razorpayPaymentId)}</small>
                  </div>
                </div>
                <div className="mt-[1%] border-t border-dashed border-slate-200 pt-[1%] text-center text-[6px] text-slate-400 sm:text-[8px]">Please arrive 10 minutes before departure · Thank you for choosing Tourflo</div>
              </div>
            </div>

            <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setIsPreviewOpen(false)}
                className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={downloadPdf}
                disabled={downloading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                <Download size={16} />
                {downloading ? 'Preparing PDF...' : 'Download Ticket PDF'}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
