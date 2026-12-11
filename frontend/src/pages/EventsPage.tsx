import { useState } from 'react';
import { BookDialog } from '../components/BookDialog';
import { EventTicket } from '../components/EventTicket';
import { ErrorNotice, SuccessNotice } from '../components/Notice';
import { SearchFilters } from '../components/SearchFilters';
import { useNow } from '../lib/useNow';
import { useResource } from '../lib/useResource';
import type { Event } from '../types';

export function EventsPage() {
  const [query, setQuery] = useState('');
  const { data: events, error, reload } = useResource<Event[]>(query ? `/events/search?${query}` : '/events');
  const [selected, setSelected] = useState<Event>();
  const [message, setMessage] = useState('');
  const now = useNow();

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-5xl sm:text-6xl">What's on</h1>
        <p className="mt-2 text-lg text-ink-soft">Concerts, conferences, matches and plays you can still catch.</p>
      </div>
      <SearchFilters
        onSearch={(next) => {
          setQuery(next);
          setMessage('');
          reload();
        }}
      />
      <SuccessNotice message={message} />
      <ErrorNotice message={error} />

      {!events && !error && <p>Loading events…</p>}
      {events?.length === 0 && (
        <p className="panel text-center">
          {query ? 'No events match these filters. Try widening your search.' : 'No upcoming events yet.'}
        </p>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        {events?.map((event) => (
          <EventTicket
            key={event.id}
            event={event}
            now={now}
            onBook={(chosen) => {
              setMessage('');
              setSelected(chosen);
            }}
          />
        ))}
      </div>

      {selected && (
        <BookDialog
          event={selected}
          onClose={() => setSelected(undefined)}
          onRejected={reload}
          onBooked={(text) => {
            setSelected(undefined);
            setMessage(text);
            reload();
          }}
        />
      )}
    </div>
  );
}
