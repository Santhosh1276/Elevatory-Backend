// routes/elevators.js
import express from "express";
import Elevator from "../models/Elevator.js";
import CommandLog from "../models/CommandLog.js";
import Alert from "../models/Alert.js";
const router = express.Router();

// GET all elevators
router.get("/", async (_req, res) => {
    res.json(await Elevator.find({}));
});

// Create new elevator (test data)
router.post("/", async (req, res) => {
    try {
        // Create a new Elevator document using request body
        const elevator = new Elevator(req.body);

        // Save it in MongoDB
        await elevator.save();

        // Respond with the created elevator
        res.status(201).json(elevator);
    } catch (err) {
        console.error("Error creating elevator:", err.message);
        res.status(400).json({ error: err.message });
    }
});


router.post("/alert", async (req, res) => {
    try {
        const { elevatorId, type, severity, message } = req.body;

        // Check if elevator exists
        const elevator = await Elevator.findById(elevatorId);
        if (!elevator) {
            return res.status(404).json({ error: "Elevator not found" });
        }

        // Create new alert
        const alert = new Alert({
            elevatorId,
            type,
            severity,
            message
        });

        await alert.save();

        res.status(201).json(alert);
    } catch (err) {
        console.error("Error creating alert:", err.message);
        res.status(400).json({ error: err.message });
    }
});

// Add alert to elevator
router.post("/:id/alert", async (req, res) => {
    try {
        const elevator = await Elevator.findById(req.params.id);
        if (!elevator) return res.status(404).json({ error: "Elevator not found" });

        elevator.alerts.push({
            type: req.body.type,
            message: req.body.message,
            createdAt: new Date(),
        });

        await elevator.save();
        res.json(elevator);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// POST start elevator
router.post("/:id/start", async (req, res) => {
    const e = await Elevator.findById(req.params.id);
    // console.log("e >>>", e)
    if (!e) return res.status(404).json({ error: "Not found" });
    if (e.isBlocked) return res.status(400).json({ error: "Blocked" });
    e.state = "IDLE";
    await e.save();
    let obj = { elevatorId: e._id, type: "START", payload: {}, status: "DONE" }
    // console.log("obj >>>>", obj)
    let createCommandLog = await CommandLog.create(obj);
    // console.log("create command log >>>",createCommandLog)
    // res.json({ ok: true });
    res.status(201).json({ "message": "created successfully", ok:true })
});

// POST stop elevator
router.post("/:id/stop", async (req, res) => {
    const e = await Elevator.findById(req.params.id);
    if (!e) return res.status(404).json({ error: "Not found" });
    e.state = "OFF";
    e.targetFloor = null;
    await e.save();
    await CommandLog.create({ elevatorId: e._id, type: "STOP", payload: {}, status: "DONE" });
    res.json({ ok: true });
});

// POST call elevator to floor
router.post("/:id/call", async (req, res) => {
    const { floor } = req.body;
    const e = await Elevator.findById(req.params.id);
    if (!e) return res.status(404).json({ error: "Not found" });
    if (e.isBlocked || e.state === "OFF") return res.status(400).json({ error: "Unavailable" });
    e.targetFloor = floor;
    await e.save();
    await CommandLog.create({ elevatorId: e._id, type: "CALL", payload: { floor }, status: "ACCEPTED" });
    res.json({ ok: true });
});

export default router;
