import { getDatabase } from '../db/database';
import {
  CreateVehicleInput,
  UpdateVehicleInput,
  Vehicle,
  VehicleSearchFilters,
} from '../types';

export class VehicleError extends Error {
  constructor(
    message: string,
    public statusCode: number = 400
  ) {
    super(message);
    this.name = 'VehicleError';
  }
}

export function createVehicle(input: CreateVehicleInput): Vehicle {
  validateVehicleInput(input);

  const db = getDatabase();
  const result = db
    .prepare(
      'INSERT INTO vehicles (make, model, category, price, quantity) VALUES (?, ?, ?, ?, ?)'
    )
    .run(input.make, input.model, input.category, input.price, input.quantity);

  return getVehicleById(Number(result.lastInsertRowid))!;
}

export function getAllVehicles(): Vehicle[] {
  const db = getDatabase();
  return db
    .prepare('SELECT * FROM vehicles ORDER BY created_at DESC')
    .all() as Vehicle[];
}

export function getVehicleById(id: number): Vehicle | undefined {
  const db = getDatabase();
  return db.prepare('SELECT * FROM vehicles WHERE id = ?').get(id) as Vehicle | undefined;
}

export function searchVehicles(filters: VehicleSearchFilters): Vehicle[] {
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (filters.make) {
    conditions.push('LOWER(make) LIKE ?');
    params.push(`%${filters.make.toLowerCase()}%`);
  }
  if (filters.model) {
    conditions.push('LOWER(model) LIKE ?');
    params.push(`%${filters.model.toLowerCase()}%`);
  }
  if (filters.category) {
    conditions.push('LOWER(category) = ?');
    params.push(filters.category.toLowerCase());
  }
  if (filters.minPrice !== undefined) {
    conditions.push('price >= ?');
    params.push(filters.minPrice);
  }
  if (filters.maxPrice !== undefined) {
    conditions.push('price <= ?');
    params.push(filters.maxPrice);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const db = getDatabase();
  return db
    .prepare(`SELECT * FROM vehicles ${where} ORDER BY created_at DESC`)
    .all(...params) as Vehicle[];
}

export function updateVehicle(id: number, input: UpdateVehicleInput): Vehicle {
  const existing = getVehicleById(id);
  if (!existing) {
    throw new VehicleError('Vehicle not found', 404);
  }

  const updated: CreateVehicleInput = {
    make: input.make ?? existing.make,
    model: input.model ?? existing.model,
    category: input.category ?? existing.category,
    price: input.price ?? existing.price,
    quantity: input.quantity ?? existing.quantity,
  };

  validateVehicleInput(updated);

  const db = getDatabase();
  db.prepare(
    'UPDATE vehicles SET make = ?, model = ?, category = ?, price = ?, quantity = ? WHERE id = ?'
  ).run(updated.make, updated.model, updated.category, updated.price, updated.quantity, id);

  return getVehicleById(id)!;
}

export function deleteVehicle(id: number): void {
  const existing = getVehicleById(id);
  if (!existing) {
    throw new VehicleError('Vehicle not found', 404);
  }

  const db = getDatabase();
  db.prepare('DELETE FROM vehicles WHERE id = ?').run(id);
}

export function purchaseVehicle(id: number): Vehicle {
  const existing = getVehicleById(id);
  if (!existing) {
    throw new VehicleError('Vehicle not found', 404);
  }
  if (existing.quantity <= 0) {
    throw new VehicleError('Vehicle is out of stock', 400);
  }

  const db = getDatabase();
  db.prepare('UPDATE vehicles SET quantity = quantity - 1 WHERE id = ?').run(id);
  return getVehicleById(id)!;
}

export function restockVehicle(id: number, amount: number): Vehicle {
  if (!amount || amount <= 0) {
    throw new VehicleError('Restock amount must be greater than 0');
  }

  const existing = getVehicleById(id);
  if (!existing) {
    throw new VehicleError('Vehicle not found', 404);
  }

  const db = getDatabase();
  db.prepare('UPDATE vehicles SET quantity = quantity + ? WHERE id = ?').run(amount, id);
  return getVehicleById(id)!;
}

function validateVehicleInput(input: CreateVehicleInput): void {
  if (!input.make?.trim()) throw new VehicleError('Make is required');
  if (!input.model?.trim()) throw new VehicleError('Model is required');
  if (!input.category?.trim()) throw new VehicleError('Category is required');
  if (input.price === undefined || input.price < 0) {
    throw new VehicleError('Price must be a non-negative number');
  }
  if (input.quantity === undefined || input.quantity < 0) {
    throw new VehicleError('Quantity must be a non-negative number');
  }
}
