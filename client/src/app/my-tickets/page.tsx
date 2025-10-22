"use client";
import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

const QRCode = dynamic(() => import('qrcode.react'), { ssr: false });

export default function MyTicketsPage() {
  const [tickets, setTickets] = useState<any[]>([]);

  useEffect(() => {
    const t = JSON.parse(localStorage.getItem('tickets') || '[]');
    setTickets(t);
  }, []);

  if (!tickets || tickets.length === 0) return <div className="p-8">No tickets yet.</div>;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">My Tickets</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {tickets.map((t, idx) => (
          <div key={t.id || idx} className="border p-4 rounded">
            <h2 className="font-semibold">{t.name || 'Ticket'}</h2>
            <p className="text-sm">{t.email}</p>
            <div className="mt-2">
              {t.qrCode ? (
                // qrCode stored as data URL by backend; render as image
                <img src={t.qrCode} alt="QR code" />
              ) : (
                <QRCode value={JSON.stringify(t)} />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
