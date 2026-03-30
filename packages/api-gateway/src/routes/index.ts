import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import partsRoutes from './parts.routes';
import supplierRoutes from './supplier.routes';
import billingRoutes from './billing.routes';
import notificationRoutes from './notification.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/parts', partsRoutes);
router.use('/supplier', supplierRoutes);
router.use('/billing', billingRoutes);
router.use('/notifications', notificationRoutes);

export default router;
