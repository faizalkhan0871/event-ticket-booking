import { useState, type FormEvent } from 'react';
import { CATEGORIES } from '../types';
import { Field, SelectField } from './Field';

const EMPTY = { name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' };

/** Turns the form into a query string, sending only the filled-in filters. */
function toQuery(filters: typeof EMPTY): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (!value.trim()) continue;
    // Date inputs mean the user's local day, not the UTC day.
    if (key === 'from') params.set(key, new Date(`${value}T00:00:00`).toISOString());
    else if (key === 'to') params.set(key, new Date(`${value}T23:59:59.999`).toISOString());
    else params.set(key, value.trim());
  }
  return params.toString();
}

interface Props {
  onSearch: (query: string, includePast: boolean) => void;
}

export function SearchFilters({ onSearch }: Props) {
  const [filters, setFilters] = useState(EMPTY);
  const [includePast, setIncludePast] = useState(false);
  const bind = (key: keyof typeof EMPTY) => ({
    value: filters[key],
    onChange: (e: { target: { value: string } }) => setFilters({ ...filters, [key]: e.target.value }),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    onSearch(toQuery(filters), includePast);
  }

  return (
    <form onSubmit={submit} className="panel grid gap-4 sm:grid-cols-2 lg:grid-cols-4" role="search">
      <Field label="Event name" {...bind('name')} />
      <Field label="Venue" {...bind('venue')} />
      <SelectField label="Category" {...bind('category')}>
        <option value="">Any category</option>
        {CATEGORIES.map((category) => (
          <option key={category} value={category}>
            {category[0].toUpperCase() + category.slice(1)}
          </option>
        ))}
      </SelectField>
      <Field label="From date" type="date" {...bind('from')} />
      <Field label="To date" type="date" {...bind('to')} />
      <Field label="Min price" type="number" min={0} {...bind('minPrice')} />
      <Field label="Max price" type="number" min={0} {...bind('maxPrice')} />
      <div className="flex items-end gap-2">
        <button type="submit" className="btn flex-1">
          Search
        </button>
        <button
          type="button"
          className="btn-quiet"
          onClick={() => {
            setFilters(EMPTY);
            setIncludePast(false);
            onSearch('', false);
          }}
        >
          Clear
        </button>
      </div>
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" checked={includePast} onChange={(e) => setIncludePast(e.target.checked)} />
        Include past events
      </label>
    </form>
  );
}
