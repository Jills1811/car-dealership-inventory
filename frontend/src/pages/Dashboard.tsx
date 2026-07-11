import { useCallback, useEffect, useState } from 'react';
import {
  createVehicle,
  deleteVehicle,
  getVehicles,
  purchaseVehicle,
  restockVehicle,
  searchVehicles,
  updateVehicle,
} from '../api';
import { useAuth } from '../context/AuthContext';
import { SearchFilters, Vehicle, VehicleFormData } from '../types';
import { SearchBar } from '../components/SearchBar';
import { VehicleCard } from '../components/VehicleCard';
import { VehicleForm } from '../components/VehicleForm';

const emptyFilters: SearchFilters = {
  make: '',
  model: '',
  category: '',
  minPrice: '',
  maxPrice: '',
};

export function Dashboard() {
  const { user, logout, isAdmin } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [filters, setFilters] = useState<SearchFilters>(emptyFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getVehicles();
      setVehicles(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load vehicles');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  async function handleSearch() {
    setLoading(true);
    setError('');
    try {
      const hasFilters = Object.values(filters).some(Boolean);
      const data = hasFilters ? await searchVehicles(filters) : await getVehicles();
      setVehicles(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  }

  function handleClearSearch() {
    setFilters(emptyFilters);
    loadVehicles();
  }

  async function handlePurchase(id: number) {
    setActionLoading(id);
    try {
      const updated = await purchaseVehicle(id);
      setVehicles((prev) => prev.map((v) => (v.id === id ? updated : v)));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Purchase failed');
    } finally {
      setActionLoading(null);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Delete this vehicle from inventory?')) return;
    setActionLoading(id);
    try {
      await deleteVehicle(id);
      setVehicles((prev) => prev.filter((v) => v.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setActionLoading(null);
    }
  }

  async function handleRestock(id: number, amount: number) {
    if (!amount || amount <= 0) return;
    setActionLoading(id);
    try {
      const updated = await restockVehicle(id, amount);
      setVehicles((prev) => prev.map((v) => (v.id === id ? updated : v)));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Restock failed');
    } finally {
      setActionLoading(null);
    }
  }

  async function handleAddVehicle(data: VehicleFormData) {
    const created = await createVehicle(data);
    setVehicles((prev) => [created, ...prev]);
    setShowAddForm(false);
  }

  async function handleUpdateVehicle(data: VehicleFormData) {
    if (!editingVehicle) return;
    const updated = await updateVehicle(editingVehicle.id, data);
    setVehicles((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
    setEditingVehicle(null);
  }

  return (
    <div className="dashboard">
      <header className="top-bar">
        <div className="brand">
          <span>🚗</span>
          <h1>AutoVault</h1>
        </div>
        <div className="user-info">
          <span>
            {user?.email} {isAdmin && <span className="badge admin">Admin</span>}
          </span>
          <button className="btn secondary" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <main className="main-content">
        <section className="hero">
          <h2>Find Your Next Ride</h2>
          <p>Browse our inventory, filter by make or price, and purchase instantly.</p>
        </section>

        <SearchBar
          filters={filters}
          onChange={setFilters}
          onSearch={handleSearch}
          onClear={handleClearSearch}
        />

        {isAdmin && (
          <div className="admin-toolbar">
            <button className="btn primary" onClick={() => setShowAddForm(true)}>
              + Add Vehicle
            </button>
          </div>
        )}

        {showAddForm && (
          <VehicleForm
            submitLabel="Add Vehicle"
            onSubmit={handleAddVehicle}
            onCancel={() => setShowAddForm(false)}
          />
        )}

        {editingVehicle && (
          <VehicleForm
            initial={editingVehicle}
            submitLabel="Update Vehicle"
            onSubmit={handleUpdateVehicle}
            onCancel={() => setEditingVehicle(null)}
          />
        )}

        {error && <div className="alert error">{error}</div>}

        {loading ? (
          <p className="status-msg">Loading inventory...</p>
        ) : vehicles.length === 0 ? (
          <p className="status-msg">No vehicles found. {isAdmin && 'Add one to get started!'}</p>
        ) : (
          <div className="vehicle-grid">
            {vehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                isAdmin={isAdmin}
                onPurchase={handlePurchase}
                onEdit={setEditingVehicle}
                onDelete={handleDelete}
                onRestock={handleRestock}
                actionLoading={actionLoading}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
