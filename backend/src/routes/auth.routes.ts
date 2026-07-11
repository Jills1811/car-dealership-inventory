import { Router, Response, NextFunction } from 'express';
import { AuthError, loginUser, registerUser } from '../services/auth.service';
import { AuthRequest } from '../middleware/auth';

const router = Router();

router.post('/register', async (req, res: Response, next: NextFunction) => {
  try {
    const { email, password, role } = req.body;
    const result = await registerUser(email, password, role);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    const result = await loginUser(email, password);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.use((err: Error, _req: AuthRequest, res: Response, next: NextFunction) => {
  if (err instanceof AuthError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }
  next(err);
});

export default router;
