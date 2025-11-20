import mongoose from "mongoose";

const betSchema = new mongoose.Schema({
rouletteId: { type: String, required: true },
betAmount: { type: Number, required: true },
betType: { type: String, required: true, enum: ["numero", "color"] },
betValue: { type: String, required: true },
payoutAmount: { type: Number },
betStatus: { type: String, enum: ["pendiente", "ganada", "perdida"], default: "pendiente" },
createdAt: { type: Date, default: Date.now }
});

export const betModel = mongoose.model("bet", betSchema);