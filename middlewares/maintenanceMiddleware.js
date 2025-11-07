// Simpler: maintenance flag from env or DB
import dotenv from 'dotenv';
dotenv.config();

const MAINTENANCE = process.env.MAINTENANCE === 'true';

export default function maintenanceMiddleware(req, res, next) {
  if (!MAINTENANCE) return next();

  // si maintenance active, on peut autoriser certaines versions etc. (spec)
  // Ici: simplification : blocage total
  return res.status(600).json({
    success: false,
    message: 'Service en maintenance. Veuillez réessayer plus tard.'
  });
}
