import List from "../models/list.js";
import Event from "../models/event.js";

export const createList = async (req, res) => {
  try {
    const { title, description, articles, cagnotte, eventId } = req.body;
    const userId = req.user.id; // supposons que tu utilises un middleware JWT

    // Vérifie que l'événement existe
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Événement non trouvé ❌" });
    }

    // Crée la liste
    const newList = new List({
      title,
      description,
      articles,
      cagnotte,
      event: eventId,
      createdBy: userId,
    });

    await newList.save();

    res.status(201).json({
      message: "Liste créée avec succès",
      list: newList,
    });
  } catch (error) {
    console.error("Erreur création liste:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Récupérer toutes les listes liées à un événement
export const getListsByEvent = async (req, res) => {
  try {
    const { eventId } = req.params;

    // Vérifie que l'événement existe
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Événement non trouvé" });
    }

    // Récupère toutes les listes associées à cet événement
    const lists = await List.find({ event: eventId })
      .populate("createdBy", "name email") // optionnel : pour afficher les infos du créateur
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Listes liées à l’événement récupérées avec succès",
      event: event.nomEvenement,
      lists,
    });
  } catch (error) {
    console.error("Erreur récupération listes:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

//Mettre à jour une liste
export const updateList = async (req, res) => {
  try {
    const { listId } = req.params;
    const userId = req.user._id;

    const list = await List.findById(listId).populate("event");
    if (!list) {
      return res.status(404).json({ message: "Liste non trouvée" });
    }

   // Vérifie si l’utilisateur est le créateur de la liste, le créateur de l’événement, ou le co-créateur
    const estCreateurListe = list.createdBy.toString() === userId.toString();
    const estCreateurEvenement = list.event.createur.toString() === userId.toString();
    const estCoCreateurEvenement =
      list.event.coCreateur &&
      list.event.coCreateur.toString() === userId.toString();

    if (!estCreateurListe && !estCreateurEvenement && !estCoCreateurEvenement) {
      return res
        .status(403)
        .json({ message: "Non autorisé à modifier cette liste" });
    }

    // Mise à jour des champs autorisés
    const { title, description, articles, cagnotte } = req.body;

    if (title) list.title = title;
    if (description) list.description = description;
    if (articles) list.articles = articles;
    if (cagnotte) list.cagnotte = cagnotte;

    await list.save();

    res.status(200).json({
      message: "Liste mise à jour avec succès",
      data: list,
    });
  } catch (error) {
    console.error("Erreur lors de la mise à jour:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// 🗑️ Supprimer une liste
export const deleteList = async (req, res) => {
  try {
    const { listId } = req.params;
    const userId = req.user._id;

    const list = await List.findById(listId).populate("event");
    if (!list) {
      return res.status(404).json({ message: "Liste non trouvée" });
    }

       // Vérifie si l’utilisateur est le créateur de la liste, le créateur ou co-créateur de l’événement
    const estCreateurListe = list.createdBy.toString() === userId.toString();
    const estCreateurEvenement = list.event.createur.toString() === userId.toString();
    const estCoCreateurEvenement =
      list.event.coCreateur &&
      list.event.coCreateur.toString() === userId.toString();

    if (!estCreateurListe && !estCreateurEvenement && !estCoCreateurEvenement) {
      return res
        .status(403)
        .json({ message: "Non autorisé à supprimer cette liste" });
    }

    await list.deleteOne();

    res.status(200).json({ message: "🗑️ Liste supprimée avec succès" });
  } catch (error) {
    console.error("Erreur suppression liste:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

