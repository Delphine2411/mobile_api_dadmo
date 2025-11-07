import User from "../models/userModel.js"; // ✅ Import ajouté
import Event from "../models/event.js";
import { success, error } from "../utils/response.js";
import { t } from '../helpers/translate.js';
import { sendSMS } from "../utils/smsService.js";
import List from "../models/list.js"; // ✅ Import ajouté

export const createEvent = async (req, res, next) => {
  try {
    const { nomEvenement, date, lieu, typeEvenement, coCreateur } = req.body;
    const userId = req.user?._id;
    const createur = userId; 
    let coCreateurId = null;

    if (!nomEvenement || !date || !lieu || !typeEvenement)
      return error(res, { message: t(req.lang, "Champs obligatoires manquants"), status: 400 });

    // Si un fichier image est uploadé
    const couverture = req.file ? `/uploads/covers/${req.file.filename}` : null;

     // 🔹 Génère un code court et unique
    const uniqueCode = nanoid(6);
    const shortLink = `https://tonapp.io/e/${uniqueCode}`;
    // 🔹 Prépare le lien WhatsApp
    const whatsappLink = `https://wa.me/?text=${encodeURIComponent(
  `🎉 Rejoins-moi à l'événement "${nomEvenement}" ! Voici le lien : ${shortLink}`
)}`;


    if (coCreateur && coCreateur.startsWith("+")) {
      const existingUser = await User.findOne({ phone: coCreateur });

      if (existingUser) {
        coCreateurId = existingUser._id;
      } else {
        // 👤 Crée un nouvel utilisateur "invité"
        const newUser = await User.create({
          phone: coCreateur,
          role: "invite",
        });
        coCreateurId = newUser._id;
      }

      // Envoi du SMS après la création réussie de l'événement
      const message = `🎉 Bonjour ! Vous avez été nommé co-créateur de l'événement "${nomEvenement}". Vous serez averti dès que l'événement est actif.`;
      await sendSMS(coCreateur, message);
    }

    // 🚫 Empêche que le co-créateur soit le même que le créateur
    if (coCreateur && coCreateur.toString() === createur.toString()) {
      return res.status(400).json({
        message: "Le co-créateur ne peut pas être le même que le créateur de l'événement.",
      });
    }

    // ✅ Création de l'événement
    const event = await Event.create({
      nomEvenement,
      date,
      lieu,
      typeEvenement,
      couverture,
      coCreateur: coCreateurId,
      createur: userId,
      shortLink,
      whatsappLink,
    });

    // 🔗 Envoie du lien à la fin (après création)
    if (coCreateur && coCreateur.startsWith("+")) {
      const lienEvenement = `https://ton-domaine.com/events/${event._id}`;
      const message = `🎉 Bonjour ! Vous avez été nommé co-créateur de l'événement "${nomEvenement}". Découvrez les détails ici : ${lienEvenement}`;
      await sendSMS(coCreateur, message);
    }

    return success(res, {
      message: t(req.lang, "Événement créé avec succès"),
      data: event,
    });
  } catch (err) {
    next(err);
  }
};

export const getMyEvents = async (req, res, next) => {
  try {
    const userId = req.user?._id;

    const events = await Event.find({
      $or: [{ createur: userId }, { coCreateur: userId }]
    }).populate("createur coCreateur", "name phone");

    if (!events.length) {
      return error(res, { message: t(req.lang, "Aucun événement trouvé"), status: 404 });
    }

    return success(res, {
      message: t(req.lang, "Événements récupérés avec succès"),
      data: events,
    });
  } catch (err) {
    next(err);
  }
};

export const getEventById = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const userId = req.user?._id;

    const event = await Event.findById(eventId).populate("createur coCreateur", "name phone");

    if (!event) {
      return error(res, { message: t(req.lang, "Événement introuvable"), status: 404 });
    }

    // Autorisation : créateur ou co-créateur uniquement
    if (event.createur.toString() !== userId.toString() && event.coCreateur?.toString() !== userId.toString()) {
      return error(res, { message: t(req.lang, "Accès non autorisé à cet événement"), status: 403 });
    }

    return success(res, {
      message: t(req.lang, "Événement récupéré avec succès"),
      data: event,
    });
  } catch (err) {
    next(err);
  }
};

export const updateEvent = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const userId = req.user?._id;

    const event = await Event.findById(eventId);
    if (!event) {
      return error(res, { message: t(req.lang, "Événement introuvable"), status: 404 });
    }

    // Autorisation : créateur ou co-créateur
    if (event.createur.toString() !== userId.toString() && event.coCreateur?.toString() !== userId.toString()) {
      return error(res, { message: t(req.lang, "Non autorisé à modifier cet événement"), status: 403 });
    }

    const { nomEvenement, date, lieu, typeEvenement } = req.body;

    if (req.file) {
      event.couverture = `/uploads/covers/${req.file.filename}`;
    }
    if (nomEvenement) event.nomEvenement = nomEvenement;
    if (date) event.date = date;
    if (lieu) event.lieu = lieu;
    if (typeEvenement) event.typeEvenement = typeEvenement;

    await event.save();

    return success(res, {
      message: t(req.lang, "Événement mis à jour avec succès"),
      data: event,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteEvent = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const userId = req.user?._id;

    const event = await Event.findById(eventId);
    if (!event) {
      return error(res, { message: t(req.lang, "Événement introuvable"), status: 404 });
    }

    // Autorisation : créateur ou co-créateur uniquement
    if (
      event.createur.toString() !== userId.toString() &&
      event.coCreateur?.toString() !== userId.toString()
    ) {
      return error(res, {
        message: t(req.lang, "Non autorisé à supprimer cet événement"),
        status: 403,
      });
    }

    // ⚠️ Supprimer les listes liées à cet événement
    const deletedLists = await List.deleteMany({ eventId });

    // Ensuite, supprimer l’événement lui-même
    await event.deleteOne();

    return success(res, {
      message: t(req.lang, "Événement et listes associées supprimés avec succès"),
      deletedListsCount: deletedLists.deletedCount,
    });
  } catch (err) {
    next(err);
  }
};

// 🔗 Récupérer un événement via le lien court
export const getEventByShortLink = async (req, res) => {
  try {
    const { code } = req.params;
    const shortLink = `https://tonapp.io/e/${code}`;

    // Recherche de l’événement correspondant
    const event = await Event.findOne({ shortLink })
      .populate("createur", "name phone")
      .populate("coCreateur", "name phone");

    if (!event) {
      return res.status(404).json({ message: "Événement introuvable ❌" });
    }

    // 🔹 Récupérer les listes associées
    const lists = await List.find({ event: event._id })
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });

    //  Si tu veux rediriger vers le frontend (ex: page React/Next.js)
    // Exemple : redirection automatique vers https://tonapp.io/events/:id
    if (req.headers.accept?.includes("text/html")) {
      return res.redirect(`https://tonapp.io/events/${event._id}`);
    }

    //  Sinon, réponse JSON (utile pour mobile ou API)
    return res.status(200).json({
      message: " Événement et listes récupérés avec succès",
      event: {
        id: event._id,
        nomEvenement: event.nomEvenement,
        date: event.date,
        lieu: event.lieu,
        typeEvenement: event.typeEvenement,
        couverture: event.couverture,
        shortLink: event.shortLink,
        createur: event.createur,
        coCreateur: event.coCreateur,
      },
      lists,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération du lien court :", error);
    res.status(500).json({ message: "Erreur serveur ⚠️" });
  }
};