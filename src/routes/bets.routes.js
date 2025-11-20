import express from "express";
import { createBet, getActiveBets } from "../controllers/bets.controllet.js";

export const betRouter = express.Router();


betRouter.post("/:id", createBet);

betRouter.get("/", getActiveBets);