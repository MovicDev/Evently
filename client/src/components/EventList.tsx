"use client";
import EventCard from './EventCard';

export default function EventList({ events }: { events: any[] }) {
  if (!events || events.length === 0) return <p>No events yet</p>;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {events.map((e) => (
        <EventCard key={e.id} event={e} />
      ))}
    </div>
  );
}
