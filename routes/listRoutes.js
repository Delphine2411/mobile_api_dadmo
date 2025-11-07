import express from "express";
import { createList , getListsByEvent, updateList, deleteList} from "../controllers/listController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/create", protect, createList);

// 📋 Récupérer toutes les listes d’un événement donné
router.get("/event/:eventId", protect, getListsByEvent);

// ✏️ Mettre à jour une liste
router.put("/:listId", protect, updateList);

// 🗑️ Supprimer une liste
router.delete("/:listId", protect, deleteList);

export default router;
