import request from 'supertest';
import { createApp } from '../src/app';

const app = createApp();

async function registerAndLogin(
  email: string,
  password: string,
  role: 'user' | 'admin' = 'user'
) {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ email, password, role });
  return res.body.token as string;
}

describe('Vehicles API', () => {
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    adminToken = await registerAndLogin('admin@test.com', 'secret123', 'admin');
    userToken = await registerAndLogin('user@test.com', 'secret123', 'user');
  });

  describe('POST /api/vehicles', () => {
    it('allows admin to add a vehicle', async () => {
      const res = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          make: 'Toyota',
          model: 'Camry',
          category: 'sedan',
          price: 25000,
          quantity: 5,
        });

      expect(res.status).toBe(201);
      expect(res.body.make).toBe('Toyota');
      expect(res.body.quantity).toBe(5);
    });

    it('rejects non-admin users', async () => {
      const res = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          make: 'Honda',
          model: 'Civic',
          category: 'sedan',
          price: 22000,
          quantity: 3,
        });

      expect(res.status).toBe(403);
    });

    it('requires authentication', async () => {
      const res = await request(app).post('/api/vehicles').send({});
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/vehicles', () => {
    it('returns all vehicles for authenticated users', async () => {
      await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          make: 'Ford',
          model: 'F-150',
          category: 'truck',
          price: 45000,
          quantity: 2,
        });

      const res = await request(app)
        .get('/api/vehicles')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].make).toBe('Ford');
    });
  });

  describe('GET /api/vehicles/search', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ make: 'Toyota', model: 'RAV4', category: 'suv', price: 32000, quantity: 4 });

      await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ make: 'BMW', model: 'M3', category: 'sports', price: 65000, quantity: 1 });
    });

    it('searches by make', async () => {
      const res = await request(app)
        .get('/api/vehicles/search?make=toyota')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].model).toBe('RAV4');
    });

    it('searches by price range', async () => {
      const res = await request(app)
        .get('/api/vehicles/search?minPrice=30000&maxPrice=50000')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].make).toBe('Toyota');
    });

    it('searches by category', async () => {
      const res = await request(app)
        .get('/api/vehicles/search?category=sports')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].make).toBe('BMW');
    });
  });

  describe('PUT /api/vehicles/:id', () => {
    it('allows admin to update a vehicle', async () => {
      const created = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ make: 'Nissan', model: 'Altima', category: 'sedan', price: 24000, quantity: 3 });

      const res = await request(app)
        .put(`/api/vehicles/${created.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ price: 23000 });

      expect(res.status).toBe(200);
      expect(res.body.price).toBe(23000);
      expect(res.body.make).toBe('Nissan');
    });
  });

  describe('DELETE /api/vehicles/:id', () => {
    it('allows admin to delete a vehicle', async () => {
      const created = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ make: 'Kia', model: 'Soul', category: 'suv', price: 20000, quantity: 2 });

      const res = await request(app)
        .delete(`/api/vehicles/${created.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(204);

      const list = await request(app)
        .get('/api/vehicles')
        .set('Authorization', `Bearer ${userToken}`);

      expect(list.body).toHaveLength(0);
    });

    it('rejects non-admin delete', async () => {
      const created = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ make: 'Kia', model: 'Soul', category: 'suv', price: 20000, quantity: 2 });

      const res = await request(app)
        .delete(`/api/vehicles/${created.body.id}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(403);
    });
  });

  describe('POST /api/vehicles/:id/purchase', () => {
    it('decreases quantity when purchasing', async () => {
      const created = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ make: 'Tesla', model: 'Model 3', category: 'sedan', price: 42000, quantity: 2 });

      const res = await request(app)
        .post(`/api/vehicles/${created.body.id}/purchase`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.quantity).toBe(1);
    });

    it('rejects purchase when out of stock', async () => {
      const created = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ make: 'Tesla', model: 'Model Y', category: 'suv', price: 52000, quantity: 0 });

      const res = await request(app)
        .post(`/api/vehicles/${created.body.id}/purchase`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/out of stock/i);
    });
  });

  describe('POST /api/vehicles/:id/restock', () => {
    it('allows admin to restock a vehicle', async () => {
      const created = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ make: 'Hyundai', model: 'Tucson', category: 'suv', price: 28000, quantity: 1 });

      const res = await request(app)
        .post(`/api/vehicles/${created.body.id}/restock`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ amount: 5 });

      expect(res.status).toBe(200);
      expect(res.body.quantity).toBe(6);
    });

    it('rejects non-admin restock', async () => {
      const created = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ make: 'Hyundai', model: 'Tucson', category: 'suv', price: 28000, quantity: 1 });

      const res = await request(app)
        .post(`/api/vehicles/${created.body.id}/restock`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ amount: 5 });

      expect(res.status).toBe(403);
    });
  });
});
