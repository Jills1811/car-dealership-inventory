import path from 'path';
import { closeDatabase, initDatabase, resetDatabase } from '../src/db/database';

process.env.JWT_SECRET = 'test-secret-key';

const testDbPath = path.join(__dirname, '..', 'data', 'test.db');

beforeAll(() => {
  initDatabase(testDbPath);
});

afterEach(() => {
  resetDatabase();
});

afterAll(() => {
  closeDatabase();
});
