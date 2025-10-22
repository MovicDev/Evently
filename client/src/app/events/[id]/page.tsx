"use client";
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, gql } from '@apollo/client';
import { ApolloProviderClient } from '../../../lib/apollo';

const EVENT_QUERY = gql`
  query Event($id: ID!) { event(id: $id) { id title description start location capacity organizer { id name } } }
`;

const REGISTER_MUTATION = gql`
  mutation Register($input: RegisterAttendeeInput!) { registerForEvent(input: $input) { id qrCode name email } }
`;

export default function EventDetailsPage({ params }: any) {
  return (
    <ApolloProviderClient>
      <EventDetailsInner params={params} />
    </ApolloProviderClient>
  );
}

function EventDetailsInner({ params }: any) {
  const id = params.id;
  const { data, loading, error } = useQuery(EVENT_QUERY, { variables: { id } });
  const [register, { loading: regLoading }] = useMutation(REGISTER_MUTATION);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;

  const event = data.event;

  async function onRegister() {
    const res = await register({ variables: { input: { eventId: id } } });
    const attendee = res.data.registerForEvent;
    // open QR in new tab
    if (attendee.qrCode) window.open(attendee.qrCode, '_blank');
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">{event.title}</h1>
      <p className="mt-2">{event.description}</p>
      <p className="mt-4">When: {new Date(event.start).toLocaleString()}</p>
      <p className="mt-2">Where: {event.location}</p>
      <button disabled={regLoading} onClick={onRegister} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded">Register</button>
    </div>
  );
}
