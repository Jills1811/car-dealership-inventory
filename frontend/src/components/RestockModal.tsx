import { FormEvent, useState } from 'react';
import { Vehicle } from '../types';
import { Modal } from './Modal';

interface RestockModalProps {
  vehicle: Vehicle;
  onSubmit: (amount: number) => Promise<void>;
  onClose: () => void;
}

export function RestockModal({ vehicle, onSubmit, onClose }: RestockModalProps) {
  const [amount, setAmount] = useState('5');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    const parsed = Number(amount);
    if (!parsed || parsed <= 0 || !Number.isInteger(parsed)) {
      setError('Enter a whole number greater than 0');
      return;
    }

    setLoading(true);
    try {
      await onSubmit(parsed);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Restock failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal title={`Restock ${vehicle.make} ${vehicle.model}`} onClose={onClose}>
      <form className="restock-form" onSubmit={handleSubmit}>
        <p className="restock-info">
          Current stock: <strong>{vehicle.quantity}</strong>
        </p>

        <label>
          How many to add?
          <input
            type="number"
            min={1}
            step={1}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            autoFocus
            required
          />
        </label>

        {error && <div className="alert error">{error}</div>}

        <div className="form-actions">
          <button type="button" className="btn secondary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button type="submit" className="btn primary" disabled={loading}>
            {loading ? 'Restocking...' : 'Restock'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
