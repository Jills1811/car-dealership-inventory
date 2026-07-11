import { Router, Response, NextFunction } from 'express';
import { authenticate, AuthRequest, requireAdmin } from '../middleware/auth';
import {
  createVehicle,
  deleteVehicle,
  getAllVehicles,
  purchaseVehicle,
  restockVehicle,
  searchVehicles,
  updateVehicle,
  VehicleError,
} from '../services/vehicle.service';

const router = Router();

router.use(authenticate);

router.post('/', requireAdmin, (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const vehicle = createVehicle(req.body);
    res.status(201).json(vehicle);
  } catch (err) {
    next(err);
  }
});

router.get('/', (_req: AuthRequest, res: Response) => {
  res.json(getAllVehicles());
});

router.get('/search', (req: AuthRequest, res: Response) => {
  const { make, model, category, minPrice, maxPrice } = req.query;
  const vehicles = searchVehicles({
    make: make as string | undefined,
    model: model as string | undefined,
    category: category as string | undefined,
    minPrice: minPrice !== undefined ? Number(minPrice) : undefined,
    maxPrice: maxPrice !== undefined ? Number(maxPrice) : undefined,
  });
  res.json(vehicles);
});

router.put('/:id', requireAdmin, (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const vehicle = updateVehicle(Number(req.params.id), req.body);
    res.json(vehicle);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAdmin, (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    deleteVehicle(Number(req.params.id));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

router.post('/:id/purchase', (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const vehicle = purchaseVehicle(Number(req.params.id));
    res.json(vehicle);
  } catch (err) {
    next(err);
  }
});

router.post('/:id/restock', requireAdmin, (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { amount } = req.body;
    const vehicle = restockVehicle(Number(req.params.id), Number(amount));
    res.json(vehicle);
  } catch (err) {
    next(err);
  }
});

router.use((err: Error, _req: AuthRequest, res: Response, next: NextFunction) => {
  if (err instanceof VehicleError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }
  next(err);
});

export default router;
