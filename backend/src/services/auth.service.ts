import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDatabase } from '../db/database';
import { JwtPayload, User, UserRole } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'test-secret-key';
const JWT_EXPIRES_IN = '24h';

export class AuthError extends Error {
  constructor(
    message: string,
    public statusCode: number = 400
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

export async function registerUser(
  email: string,
  password: string,
  role: UserRole = 'user'
): Promise<{ user: Omit<User, 'password_hash'>; token: string }> {
  if (!email || !password) {
    throw new AuthError('Email and password are required');
  }

  if (password.length < 6) {
    throw new AuthError('Password must be at least 6 characters');
  }

  const db = getDatabase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    throw new AuthError('Email already registered', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const result = db
    .prepare('INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)')
    .run(email, passwordHash, role);

  const user = db
    .prepare('SELECT id, email, role, created_at FROM users WHERE id = ?')
    .get(result.lastInsertRowid) as Omit<User, 'password_hash'>;

  const token = generateToken({ userId: user.id, email: user.email, role: user.role });
  return { user, token };
}

export async function loginUser(
  email: string,
  password: string
): Promise<{ user: Omit<User, 'password_hash'>; token: string }> {
  if (!email || !password) {
    throw new AuthError('Email and password are required');
  }

  const db = getDatabase();
  const user = db
    .prepare('SELECT id, email, password_hash, role, created_at FROM users WHERE email = ?')
    .get(email) as User | undefined;

  if (!user) {
    throw new AuthError('Invalid email or password', 401);
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    throw new AuthError('Invalid email or password', 401);
  }

  const { password_hash: _, ...safeUser } = user;
  const token = generateToken({ userId: user.id, email: user.email, role: user.role });
  return { user: safeUser, token };
}

export function generateToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET) as JwtPayload;
}

export function getUserById(id: number): Omit<User, 'password_hash'> | undefined {
  const db = getDatabase();
  return db
    .prepare('SELECT id, email, role, created_at FROM users WHERE id = ?')
    .get(id) as Omit<User, 'password_hash'> | undefined;
}
