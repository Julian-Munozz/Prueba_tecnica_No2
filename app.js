import express from "express";
import dotenv from "dotenv";
import cors from "cors"
import { connectionDB } from "./src/config/db.js";
import { rouletteRouter } from "./src/routes/roulettes.routes.js";
import { betRouter } from "./src/routes/bets.routes.js";

const app = express();
dotenv.config();
const port = process.env.PORT;
connectionDB();
app.get("/", (req, res) => {
    res.send("El servidor está activo")
});
app.use(cors());
app.use(express.json());
app.use("/roulettes", rouletteRouter);
app.use("/bets", betRouter);
app.listen(port, () => {
    console.log(`El servidor funciona en el puerto http://localhost:${port}`);
});