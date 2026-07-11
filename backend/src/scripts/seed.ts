import dotenv from 'dotenv';
import { initDatabase, getDatabase, closeDatabase } from '../db/database';
import { registerUser } from '../services/auth.service';
import { createVehicle } from '../services/vehicle.service';

dotenv.config();

async function seed() {
  initDatabase();

  const db = getDatabase();

  // Clear existing data for a fresh seed
  db.exec('DELETE FROM vehicles');
  db.exec('DELETE FROM users');

  console.log('Creating admin user...');
  await registerUser('admin@dealership.com', 'admin123', 'admin');

  console.log('Creating sample customer...');
  await registerUser('customer@example.com', 'customer123', 'user');

  const sampleVehicles = [
    { make: 'Toyota', model: 'Camry', category: 'sedan', price: 28500, quantity: 8 },
    { make: 'Honda', model: 'CR-V', category: 'suv', price: 34000, quantity: 5 },
    { make: 'Ford', model: 'F-150', category: 'truck', price: 52000, quantity: 3 },
    { make: 'Tesla', model: 'Model 3', category: 'electric', price: 42990, quantity: 6 },
    { make: 'BMW', model: 'M4', category: 'sports', price: 78900, quantity: 2 },
    { make: 'Mercedes-Benz', model: 'S-Class', category: 'luxury', price: 115000, quantity: 1 },
    { make: 'Hyundai', model: 'Elantra', category: 'sedan', price: 22500, quantity: 0 },
  ];

  console.log('Adding sample vehicles...');
  for (const vehicle of sampleVehicles) {
    createVehicle(vehicle);
  }

  console.log('\nSeed complete!');
  console.log('Admin login:    admin@dealership.com / admin123');
  console.log('Customer login: customer@example.com / customer123');

  closeDatabase();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
