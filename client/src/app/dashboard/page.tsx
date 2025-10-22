"use client";
import React from 'react';
import { useQuery, gql } from '@apollo/client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LabelList } from 'recharts';

const DASHBOARD_QUERY = gql`
  query Dashboard {
    events { id title attendeesCount }
    attendees { id }
  }
`;

export default function DashboardPage() {
  const { loading, data, error } = useQuery(DASHBOARD_QUERY);
  if (loading) return <div className="p-8">Loading...</div>;
  if (error) return <div className="p-8">Error: {error.message}</div>;

  const totalEvents = data.events.length;
  const totalAttendees = data.attendees.length;
  const chartData = data.events.map((e: any) => ({ name: e.title, registrations: e.attendeesCount || 0 }));

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>
      <div className="flex gap-8 mb-8">
        <div className="bg-blue-100 text-blue-800 rounded p-4 min-w-[120px]">
          <div className="text-lg font-semibold">Total Events</div>
          <div className="text-3xl font-bold">{totalEvents}</div>
        </div>
        <div className="bg-green-100 text-green-800 rounded p-4 min-w-[120px]">
          <div className="text-lg font-semibold">Total Attendees</div>
          <div className="text-3xl font-bold">{totalAttendees}</div>
        </div>
      </div>
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Registrations per Event</h2>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="registrations" fill="#3182ce">
              <LabelList dataKey="registrations" position="top" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
