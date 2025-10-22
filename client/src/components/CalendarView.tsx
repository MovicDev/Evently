"use client";
import React, { useState } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import enUS from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { gql, useQuery } from '@apollo/client';
import EventModal from './EventModal';

const locales = { 'en-US': enUS };
const localizer = dateFnsLocalizer({
  format: (date: Date, formatStr: string, locale?: Locale) => format(date, formatStr, { locale }),
  parse: (value: string, formatStr: string, locale?: Locale) => parse(value, formatStr, new Date(), { locale }),
  startOfWeek: (date: Date, locale?: Locale) => startOfWeek(date, { locale }),
  getDay: (date: Date) => getDay(date),
  locales,
});

const EVENTS_QUERY = gql`query Events { events { id title description start end location } }`;

export default function CalendarView() {
  const { loading, data, error } = useQuery(EVENTS_QUERY);
  const [selected, setSelected] = useState<any>(null);
  const [open, setOpen] = useState(false);

  if (loading) return <p>Loading calendar...</p>;
  if (error) return <p>Error loading events: {error.message}</p>;

  const events = (data.events || []).map((e: any) => ({
    id: e.id,
    title: e.title,
    start: new Date(e.start),
    end: e.end ? new Date(e.end) : new Date(e.start),
    allDay: false,
    resource: e,
  }));

  function onSelectEvent(ev: any) {
    setSelected(ev.resource);
    setOpen(true);
  }

  return (
    <div>
      <Calendar localizer={localizer} events={events} startAccessor="start" endAccessor="end" style={{ height: 600 }} onSelectEvent={onSelectEvent} />
      <EventModal isOpen={open} onRequestClose={() => setOpen(false)} event={selected} />
    </div>
  );
}
