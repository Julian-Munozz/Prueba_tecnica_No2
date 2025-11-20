import { betModel } from "../models/bet.model.js";
import { rouletteModel } from "../models/roulette.model.js";

// Crear ruleta
export const createRoulette = async (req, res) => {
    try {
        const newRoulette = await rouletteModel.create({
            winningNumber: null,
            winningColor: null,
            rouletteStatus: "cerrada",
            createdAt: new Date()
        });

        return res.status(201).json({
            message: "Ruleta creada correctamente.",
            rouletteId: newRoulette._id
        });

    } catch (error) {
        return res.status(400).json({
            message: "No fue posible crear la ruleta.",
            error: error.message || error
        });
    }
};

// Abrir ruleta
export const openRoulette = async (req, res) => {
    try {
        const rouletteId = req.params.id;

        const openedRoulette = await rouletteModel.findOneAndUpdate(
            { _id: rouletteId, rouletteStatus: "cerrada" },
            { rouletteStatus: "abierta" },
            { new: true }
        );

        if (!openedRoulette) {
            const rouletteExists = await rouletteModel.findById(rouletteId);

            if (!rouletteExists) {
                return res.status(404).json({
                    message: "La ruleta no existe. Verifique el ID proporcionado."
                });
            }

            return res.status(409).json({
                message: "La ruleta ya estaba abierta."
            });
        }

        return res.status(200).json({
            message: "La ruleta fue abierta correctamente. Ahora puede recibir apuestas.",
            status: openedRoulette.rouletteStatus
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error al intentar abrir la ruleta.",
            error: error.message || error
        });
    }
};

// Cerrar ruleta
export const closeRoulette = async (req, res) => {
    try {
        const rouletteId = req.params.id;

        const generateWinningNumber = () => Math.floor(Math.random() * 37);

        const getWinningColor = (number) => {
            if (number === 0) return "verde";
            return number % 2 === 0 ? "rojo" : "negro";
        };

        const payNumber = 5;
        const payColor = 1.8;

        const winningNumber = generateWinningNumber();
        const winningColor = getWinningColor(winningNumber);
        const assignColor = winningNumber === 0 ? null : winningColor;

        const closedRoulette = await rouletteModel.findOneAndUpdate(
            { _id: rouletteId, rouletteStatus: "abierta" },
            {
                rouletteStatus: "cerrada",
                winningNumber,
                winningColor: assignColor,
                closedAt: new Date()
            },
            { new: true }
        );

        if (!closedRoulette) {
            const rouletteExists = await rouletteModel.findById(rouletteId);

            if (!rouletteExists) {
                return res.status(404).json({
                    message: "La ruleta no existe. Verifique el ID proporcionado."
                });
            }

            return res.status(409).json({
                message: "La ruleta ya estaba cerrada."
            });
        }

        const pendingBets = await betModel.find({
            rouletteId,
            betStatus: "pendiente"
        });

        const results = [];

        for (const bet of pendingBets) {
            let winnings = 0;
            let finalStatus = "perdida";
            const amount = bet.betAmount;

            if (bet.betType === "numero") {
                if (parseInt(bet.betValue) === winningNumber) {
                    winnings = amount * (payNumber + 1);
                    finalStatus = "ganada";
                }
            } else if (bet.betType === "color") {
                if (bet.betValue === assignColor) {
                    winnings = amount * (payColor + 1);
                    finalStatus = "ganada";
                }
            }

            await betModel.updateOne(
                { _id: bet._id },
                { betStatus: finalStatus, winnings }
            );

            results.push({
                betId: bet._id,
                betType: bet.betType,
                betAmount: amount,
                betStatus: finalStatus,
                winnings
            });
        }

        return res.status(200).json({
            message: "Ruleta cerrada. Apuestas procesadas correctamente.",
            winningNumber,
            winningColor: assignColor,
            totalBets: results.length,
            results
        });

    } catch (error) {
        return res.status(500).json({
            message: "Ocurrió un error al cerrar la ruleta.",
            error: error.message || error
        });
    }
};

// Listar todas las ruletas
export const getRoulettes = async (req, res) => {
    try {
        const roulettes = await rouletteModel.find();

        return res.status(200).json({
            message: "Listado de ruletas obtenido correctamente.",
            data: roulettes
        });

    } catch (error) {
        return res.status(500).json({
            message: "Ocurrió un error al obtener las ruletas.",
            error: error.message || error
        });
    }
};

// Listar ruletas abiertas
export const getOpenRoulettes = async (req, res) => {
    try {
        const openRoulettes = await rouletteModel.find({
            rouletteStatus: "abierta"
        });

        if (openRoulettes.length === 0) {
            return res.status(404).json({
                message: "No hay ruletas abiertas actualmente."
            });
        }

        return res.status(200).json({
            message: `Se encontraron ${openRoulettes.length} ruletas abiertas.`,
            data: openRoulettes
        });

    } catch (error) {
        return res.status(500).json({
            message: "Ocurrió un error al obtener las ruletas abiertas.",
            error: error.message || error
        });
    }
};