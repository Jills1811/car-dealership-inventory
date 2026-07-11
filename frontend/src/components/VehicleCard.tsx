import { Vehicle } from '../types';

interface VehicleCardProps {
  vehicle: Vehicle;
  isAdmin: boolean;
  onPurchase: (id: number) => void;
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (id: number) => void;
  onRestock: (id: number, amount: number) => void;
  actionLoading: number | null;
}

const categoryIcons: Record<string, string> = {
  sedan: '🚙',
  suv: '🚐',
  truck: '🛻',
  sports: '🏎️',
  electric: '⚡',
  luxury: '✨',
};

export function VehicleCard({
  vehicle,
  isAdmin,
  onPurchase,
  onEdit,
  onDelete,
  onRestock,
  actionLoading,
}: VehicleCardProps) {
  const outOfStock = vehicle.quantity === 0;
  const loading = actionLoading === vehicle.id;

  return (
    <article className={`vehicle-card ${outOfStock ? 'out-of-stock' : ''}`}>
      <div className="vehicle-icon">{categoryIcons[vehicle.category] || '🚗'}</div>

      <div className="vehicle-info">
        <span className="vehicle-category">{vehicle.category}</span>
        <h3>
          {vehicle.make} {vehicle.model}
        </h3>
        <p className="vehicle-price">${vehicle.price.toLocaleString()}</p>
        <p className={`vehicle-stock ${outOfStock ? 'empty' : ''}`}>
          {outOfStock ? 'Out of stock' : `${vehicle.quantity} in stock`}
        </p>
      </div>

      <div className="vehicle-actions">
        <button
          className="btn primary"
          disabled={outOfStock || loading}
          onClick={() => onPurchase(vehicle.id)}
        >
          {loading ? 'Processing...' : 'Purchase'}
        </button>

        {isAdmin && (
          <div className="admin-actions">
            <button className="btn secondary" disabled={loading} onClick={() => onEdit(vehicle)}>
              Edit
            </button>
            <button
              className="btn secondary"
              disabled={loading}
              onClick={() => {
                const amount = prompt('Restock amount:', '5');
                if (amount) onRestock(vehicle.id, Number(amount));
              }}
            >
              Restock
            </button>
            <button className="btn danger" disabled={loading} onClick={() => onDelete(vehicle.id)}>
              Delete
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
