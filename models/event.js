import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    nomEvenement: { type: String, required: true },
    date: { type: Date, required: true },
    lieu: { type: String, required: true },
    typeEvenement: { type: String, required: true },
    couverture: { type: String }, // image optionnelle
    coCreateur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    shortLink: { type: String, unique: true },
    createur: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Event", eventSchema);
