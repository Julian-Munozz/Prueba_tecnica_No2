import mongoose from "mongoose";

const rouletteSchema = new mongoose.Schema({
    rouletteNumber: { type: Number },
    rouletteColor: { type: String },
    rouletteStatus: { type: String, required: true, enum: ["abierta", "cerrada"], default: "cerrada" },
    openedAt: { type: Date, required: true, default: Date.now },
    closedAt: { type: Date }
});

export const rouletteModel = mongoose.model("roulette", rouletteSchema);