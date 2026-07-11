import { FormEvent, useEffect, useState } from 'react';
import { Vehicle, VehicleFormData } from '../types';

const CATEGORIES = ['sedan', 'suv', 'truck', 'sports', 'electric', 'luxury'];

interface VehicleFormProps {
  initial?: Vehicle;
  onSubmit: (data: VehicleFormData) => Promise<void>;
  onCancel: () => void;
  submitLabel: string;
}

const emptyForm: VehicleFormData = {
  make: '',
  model: '',
  category: 'sedan',
  price: 0,
  quantity: 0,
};

export function VehicleForm({ initial, onSubmit, onCancel, submitLabel }: VehicleFormProps) {
  const [form, setForm] = useState<VehicleFormData>(
    initial
      ? {
          make: initial.make,
          model: initial.model,
          category: initial.category,
          price: initial.price,
          quantity: initial.quantity,
        }
      : emptyForm
  );
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initial) {
      setForm({
        make: initial.make,
        model: initial.model,
        category: initial.category,
        price: initial.price,
        quantity: initial.quantity,
      });
    } else {
      setForm(emptyForm);
    }
    setError('');
  }, [initial]);

  function updateField<K extends keyof VehicleFormData>(key: K, value: VehicleFormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save vehicle');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="vehicle-form" onSubmit={handleSubmit}>
      {error && <div className="alert error">{error}</div>}

      <div className="form-grid">
        <label>
          Make
          <input value={form.make} onChange={(e) => updateField('make', e.target.value)} required />
        </label>
        <label>
          Model
          <input value={form.model} onChange={(e) => updateField('model', e.target.value)} required />
        </label>
        <label>
          Category
          <select value={form.category} onChange={(e) => updateField('category', e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Price ($)
          <input
            type="number"
            min={0}
            value={form.price}
            onChange={(e) => updateField('price', Number(e.target.value))}
            required
          />
        </label>
        <label>
          Quantity
          <input
            type="number"
            min={0}
            value={form.quantity}
            onChange={(e) => updateField('quantity', Number(e.target.value))}
            required
          />
        </label>
      </div>

      <div className="form-actions">
        <button type="button" className="btn secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn primary" disabled={loading}>
          {loading ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
