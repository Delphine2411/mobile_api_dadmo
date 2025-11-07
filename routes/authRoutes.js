import express from 'express';
import { register, login, refreshToken, profile } from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/auth/register', register);
router.post('/auth/login', login);
router.post('/auth/refresh-token', refreshToken);
router.get('/auth/profile', protect, profile);


export default router;
