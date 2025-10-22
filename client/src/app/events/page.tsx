"use client";
import { useQuery, gql } from '@apollo/client';
import { ApolloProviderClient } from '../../lib/apollo';
import EventList from '../../components/EventList';
import CalendarView from '../../components/CalendarView';

const EVENTS_QUERY = gql`
  query Events { events { id title description start organizer { id name } } }
`;

export default function EventsPage() {
  return (
    <ApolloProviderClient>
      <EventsInner />
    </ApolloProviderClient>
  );
}

function EventsInner() {
  const { loading, data, error } = useQuery(EVENTS_QUERY);
  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Events</h1>
      <CalendarView />
      <h2 className="text-xl font-semibold mt-8">All events</h2>
      <EventList events={data.events} />
    </div>
  );
}
