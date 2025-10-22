"use client";
import Link from 'next/link';

export default function EventCard({ event }: any) {
  return (
    <div className="border p-4 rounded shadow-sm">
      <h3 className="text-lg font-semibold">{event.title}</h3>
      <p className="text-sm text-muted-foreground">{event.description}</p>
      <p className="mt-2 text-sm">{new Date(event.start).toLocaleString()}</p>
      <Link className="mt-3 inline-block text-blue-600" href={`/events/${event.id}`}>View details</Link>
    </div>
  );
}
