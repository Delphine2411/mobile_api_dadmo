import mongoose from "mongoose";

const articleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  image: { type: String },
  link: { type: String },
  price: { type: Number },
});

const cagnotteSchema = new mongoose.Schema({
  objectif: { type: Number, required: true },
  montantCollecte: { type: Number, default: 0 },
  description: { type: String },
});

const listSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  articles: [articleSchema],
  cagnotte: cagnotteSchema,
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true }, // 🔗 lien vers événement
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("List", listSchema);
