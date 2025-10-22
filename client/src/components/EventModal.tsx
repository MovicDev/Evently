"use client";
import React from 'react';
import Modal from 'react-modal';
import { gql, useMutation } from '@apollo/client';

const REGISTER_MUTATION = gql`
  mutation Register($input: RegisterAttendeeInput!) { registerForEvent(input: $input) { id qrCode name email } }
`;

Modal.setAppElement && Modal.setAppElement('#__next');

export default function EventModal({ isOpen, onRequestClose, event }: any) {
  const [register, { loading }] = useMutation(REGISTER_MUTATION);

  async function handleRegister() {
    const res = await register({ variables: { input: { eventId: event.id } } });
    const attendee = res.data.registerForEvent;
    // store ticket locally for My Tickets page
    const tickets = JSON.parse(localStorage.getItem('tickets') || '[]');
    tickets.push(attendee);
    localStorage.setItem('tickets', JSON.stringify(tickets));
    // open QR in new tab
    if (attendee.qrCode) window.open(attendee.qrCode, '_blank');
    onRequestClose();
  }

  if (!event) return null;

  return (
    <Modal isOpen={isOpen} onRequestClose={onRequestClose} contentLabel="Event details" className="p-6 bg-white rounded max-w-xl mx-auto mt-24">
      <h2 className="text-xl font-bold">{event.title}</h2>
      <p className="mt-2">{event.description}</p>
      <p className="mt-2">When: {new Date(event.start).toLocaleString()}</p>
      <p className="mt-2">Where: {event.location}</p>
      <div className="mt-4 flex gap-2">
        <button onClick={handleRegister} disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded">Register</button>
        <button onClick={onRequestClose} className="px-4 py-2 bg-gray-200 rounded">Close</button>
      </div>
    </Modal>
  );
}
