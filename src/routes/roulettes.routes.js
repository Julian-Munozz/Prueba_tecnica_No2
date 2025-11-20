import express from "express";
import { createRoulette, getRoulettes, getOpenRoulettes, openRoulette, closeRoulette } from "../controllers/roulettes.controller.js";

export const rouletteRouter = express.Router();

rouletteRouter.post("/", createRoulette);
rouletteRouter.get("/", getRoulettes);
rouletteRouter.get("/opened", getOpenRoulettes);
rouletteRouter.put("/open/:id", openRoulette);
rouletteRouter.put("/closed/:id", closeRoulette);