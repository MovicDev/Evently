"use client";

import { useEffect } from 'react';
import { gql, useQuery } from '@apollo/client';
import Link from 'next/link';
import dynamic from 'next/dynamic';

const QRCode = dynamic(() => import('qrcode.react'), { ssr: false });

const GET_MY_REGISTRATIONS = gql`
  query GetMyRegistrations {
    me {
      id
      email
    }
  }
`;

export default function MyTicketsPage() {
  const { data, loading, error } = useQuery(GET_MY_REGISTRATIONS);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">Loading tickets...</h2>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">Error loading tickets</h2>
            <p className="mt-4 text-red-600">{error.message}</p>
            <Link href="/login" className="mt-4 text-blue-600 hover:underline">
              Please log in to view your tickets
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const tickets = data?.myTickets || [];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">My Tickets</h2>
          <p className="mt-4 text-lg text-gray-500">
            View and manage your event tickets
          </p>
        </div>

        <div className="mt-12">
          {tickets.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <h3 className="mt-2 text-sm font-semibold text-gray-900">No tickets found</h3>
              <p className="mt-1 text-sm text-gray-500">
                Get started by purchasing tickets to an event.
              </p>
              <div className="mt-6">
                <Link
                  href="/"
                  className="inline-flex items-center rounded-md bg-black px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-gray-800"
                >
                  Browse Events
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {tickets.map((ticket: any) => (
                <div
                  key={ticket.id}
                  className="bg-white shadow rounded-lg overflow-hidden"
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {ticket.event.title}
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                          {ticket.name}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium
                          ${ticket.checkedIn
                            ? 'bg-green-100 text-green-800'
                            : 'bg-blue-100 text-blue-800'
                          }`}
                      >
                        {ticket.checkedIn ? 'Checked In' : 'Not Checked In'}
                      </span>
                    </div>

                    <div className="mt-4">
                      <div className="text-center">
                        {ticket.qrCode ? (
                          <img src={ticket.qrCode} alt="Event QR Code" className="mx-auto" />
                        ) : (
                          <QRCode
                            value={JSON.stringify({
                              attendeeId: ticket.id,
                              eventId: ticket.event.id,
                              name: ticket.name,
                              email: ticket.email
                            })}
                            size={150}
                            level="H"
                            includeMargin={true}
                          />
                        )}
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4">
                      <div>
                        <div className="text-sm text-gray-500">Date & Time</div>
                        <div className="mt-1 text-sm font-medium text-gray-900">
                          {new Date(ticket.event.start).toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Location</div>
                        <div className="mt-1 text-sm font-medium text-gray-900">
                          {ticket.event.location || 'Location TBA'}
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex gap-3">
                      <Link
                        href={`/events/${ticket.event.id}`}
                        className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                      >
                        Event Details
                      </Link>
                      {ticket.status === 'VALID' && (
                        <button
                          onClick={() => {
                            window.print();
                          }}
                          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-black hover:bg-gray-800"
                        >
                          Print Ticket
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
