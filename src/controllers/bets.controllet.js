import { betModel } from "../models/bet.model.js"; 
import { rouletteModel } from "../models/roulette.model.js";

// Crear apuestas en una ruleta abierta
export const createBet = async (req, res) => {
    const maxAmount = 10000;
    const minNumber = 0;
    const maxNumber = 36;

    const rouletteId = req.params.id;
    const betsList = req.body;

    const rouletteData = await rouletteModel.findById(rouletteId);

    if (!rouletteData || rouletteData.rouletteStatus !== "abierta") {
        return res.status(403).json({
            message: "No es posible registrar apuestas: la ruleta no existe o se encuentra cerrada."
        });
    }

    const validatedBets = [];
    const validationErrors = [];

    for (const bet of betsList) {
        const { betType, betValue, betAmount } = bet;
        let isValid = true;

        if (betAmount <= 0 || betAmount > maxAmount) {
            validationErrors.push({
                error: `El monto indicado no es válido. Debe ser mayor que 0 y no superar los ${maxAmount}.`
            });
            isValid = false;
        }

        if (betType === "numero") {
            const parsedNumber = parseInt(betValue);

            if (isNaN(parsedNumber) || parsedNumber < minNumber || parsedNumber > maxNumber) {
                validationErrors.push({
                    error: `El número apostado está fuera del rango permitido (${minNumber} - ${maxNumber}).`
                });
                isValid = false;
            }

        } else if (betType === "color") {
            if (betValue !== "rojo" && betValue !== "negro") {
                validationErrors.push({
                    error: `El color apostado no es válido. Solo se permiten los valores "rojo" o "negro".`
                });
                isValid = false;
            }

        } else {
            validationErrors.push({
                error: `El tipo de apuesta especificado no es válido. Debe ser "numero" o "color".`
            });
            isValid = false;
        }

        if (isValid) validatedBets.push(bet);
    }

    if (validationErrors.length > 0) {
        return res.status(400).json({
            message: "Una o más apuestas no cumplen con las reglas establecidas.",
            errors: validationErrors
        });
    }

    try {
        const betsPreparedToSave = validatedBets.map(bet => ({
            ...bet,
            rouletteId,
            betStatus: "pendiente",
            betDate: Date.now()
        }));

        await betModel.insertMany(betsPreparedToSave);

        return res.status(201).json({
            message: `Se registraron correctamente ${betsPreparedToSave.length} apuestas.`
        });

    } catch (error) {
        return res.status(400).json({
            message: "Ocurrió un error al intentar guardar las apuestas.",
            error: error.message || error
        });
    }
};

export const getActiveBets = async (req, res) => {
    try {
        const activeBets = await betModel.find({ betStatus: "pendiente" });

        return res.status(200).json({
            message: "Apuestas en curso obtenidas correctamente.",
            data: activeBets
        });

    } catch (error) {
        return res.status(500).json({
            message: "Ocurrió un error al obtener las apuestas en curso.",
            error: error.message || error
        });
    }
};