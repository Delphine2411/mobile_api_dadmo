import express from 'express';
import authRoutes from './authRoutes.js';
import eventRoutes from './eventRoutes.js';
import listRoutes from './listRoutes.js';

const router = express.Router();

router.use('/', authRoutes);
router.use('/', eventRoutes);
router.use('/', listRoutes);

// ajoute d'autres routes ici, ex: router.use('/users', userRoutes);

export default router;
