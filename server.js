import express from 'express';
import dotenv from 'dotenv';
import morgan from 'morgan';
import cors from 'cors';
import connectDB from './config/db.js';
import path from "path";
import routes from './routes/userRoutes.js';
import eventRoutes from "./routes/eventRoutes.js";
import listRoutes from "./routes/listRoutes.js";
import versionMiddleware from './middlewares/versionMiddleware.js';
import maintenanceMiddleware from './middlewares/maintenanceMiddleware.js';
//import languageMiddleware from './middlewares/languageMiddleware.js';
import errorHandler from './middlewares/errorHandler.js';
import { detectLanguage } from './middlewares/languageMiddleware.js';

dotenv.config();
await connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Middlewares globaux (ordre d'exécution spec)
app.use(versionMiddleware);        // Priorité 1
app.use(maintenanceMiddleware);    // Priorité 2
//app.use(languageMiddleware);       // Injecte req.lang (pour messages localisés)
app.use(detectLanguage);

// Routes publiques & privées
app.use('/api/v1', routes);
app.use("/api/v1/events", eventRoutes);
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
app.use("/api/v1/lists", listRoutes);

// Central error handler 
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Serveur lancé sur le port ${PORT}`));
