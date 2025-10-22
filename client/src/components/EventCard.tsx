"use client";
import { useState } from 'react';
import Link from 'next/link';
import PurchaseModal from './PurchaseModal';
import { useRouter } from 'next/navigation';

export default function EventCard({ event }: any) {
  const router = useRouter();
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);

  const handleTicketPurchase = (ticket: any) => {
    // Redirect to tickets page after successful purchase
    router.push('/my-tickets');
  };

  return (
    <article className="flex gap-4 bg-white rounded-xl shadow-lg overflow-hidden">
      <img 
        src={event.imageUrl || "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=300&q=80"} 
        alt={event.title}
        className="w-[260px] h-[180px] object-cover flex-shrink-0"
      />

      <div className="flex flex-col gap-3 p-4 flex-grow">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-block px-3 py-1 rounded-full text-sm font-semibold bg-gray-100">
              {event.category || 'Event'}
            </span>
            <h3 className="text-xl font-bold mt-2">{event.title}</h3>
          </div>
          {event.capacity && (
            <span className="text-sm text-gray-600">
              {event.attendeesCount || 0}/{event.capacity} spots
            </span>
          )}
        </div>

        <p className="text-gray-600 text-sm line-clamp-2">
          {event.description}
        </p>

        <div className="mt-auto flex items-center justify-between">
          <div>
            <div className="font-semibold">{event.organizer?.name || 'Organizer'}</div>
            <div className="text-sm text-gray-500">
              {new Date(event.start).toLocaleString()}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setIsPurchaseModalOpen(true)}
              className="px-4 py-2 bg-black text-white rounded-lg hover:opacity-90 transition-opacity"
            >
              Get Ticket
            </button>
            <Link
              href={`/events/${event.id}`}
              className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Details
            </Link>
          </div>
        </div>
      </div>

      <PurchaseModal
        isOpen={isPurchaseModalOpen}
        setIsOpen={setIsPurchaseModalOpen}
        event={event}
        onSuccess={handleTicketPurchase}
      />
    </article>
  );
}
