import { FormEvent } from 'react';
import { SearchFilters } from '../types';

interface SearchBarProps {
  filters: SearchFilters;
  onChange: (filters: SearchFilters) => void;
  onSearch: () => void;
  onClear: () => void;
}

export function SearchBar({ filters, onChange, onSearch, onClear }: SearchBarProps) {
  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSearch();
  }

  function update(key: keyof SearchFilters, value: string) {
    onChange({ ...filters, [key]: value });
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <input
        placeholder="Make (e.g. Toyota)"
        value={filters.make}
        onChange={(e) => update('make', e.target.value)}
      />
      <input
        placeholder="Model (e.g. Camry)"
        value={filters.model}
        onChange={(e) => update('model', e.target.value)}
      />
      <select value={filters.category} onChange={(e) => update('category', e.target.value)}>
        <option value="">All categories</option>
        <option value="sedan">Sedan</option>
        <option value="suv">SUV</option>
        <option value="truck">Truck</option>
        <option value="sports">Sports</option>
        <option value="electric">Electric</option>
        <option value="luxury">Luxury</option>
      </select>
      <input
        type="number"
        placeholder="Min price"
        value={filters.minPrice}
        onChange={(e) => update('minPrice', e.target.value)}
      />
      <input
        type="number"
        placeholder="Max price"
        value={filters.maxPrice}
        onChange={(e) => update('maxPrice', e.target.value)}
      />
      <button type="submit" className="btn primary">
        Search
      </button>
      <button type="button" className="btn secondary" onClick={onClear}>
        Clear
      </button>
    </form>
  );
}
