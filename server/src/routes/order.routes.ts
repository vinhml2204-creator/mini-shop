import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/order.controller';
import { authenticate, isAdmin } from '../middlewares/auth.middleware';

const router = Router();

router.post('/', authenticate, createOrder);
router.get('/my-orders', authenticate, getMyOrders);
router.get('/', authenticate, isAdmin, getAllOrders);
router.patch('/:id/status', authenticate, isAdmin, updateOrderStatus);

export default router;