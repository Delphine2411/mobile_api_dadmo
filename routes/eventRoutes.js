import express from "express";
import { createEvent, getMyEvents, getEventById, updateEvent, deleteEvent, getEventByShortLink } from "../controllers/eventController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { uploadCover } from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// Route pour créer un événement avec upload d'image
router.post("/create", protect, uploadCover.single("couverture"), createEvent);
router.get("/create", protect, getMyEvents);
router.get("/:eventId", protect, getEventById);
router.put("/:eventId", protect, updateEvent);
router.delete("/:eventId", protect, deleteEvent);
// 🌐 Lien court : /api/v1/events/short/:code
router.get("/short/:code", getEventByShortLink);

export default router;
