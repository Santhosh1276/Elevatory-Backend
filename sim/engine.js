// sim/engine.js
import Elevator from "../models/Elevator.js";
import Snapshot from "../models/SensorSnapshot.js";
import Alert from "../models/Alert.js";

// Helper: keep value within range
function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

// Simulation loop
export function startSimulation(io) {
    setInterval(async () => {
        const elevators = await Elevator.find({}); // Fetch all elevators from DB
        const now = Date.now();

        for (const e of elevators) {
            let currentFloor = e.currentFloor;
            let state = e.state;
            let doorOpenPct = 0;

            // --- Elevator logic ---
            if (!e.isBlocked && state !== "OFF" && e.targetFloor != null && e.targetFloor !== currentFloor) {
                state = "RUNNING"; // Moving
                const direction = e.targetFloor > currentFloor ? 1 : -1;
                currentFloor += direction; // Move one floor at a time
                if (currentFloor === e.targetFloor) {
                    state = "IDLE"; // Arrived
                    doorOpenPct = 100; // Doors open
                    setTimeout(() => Elevator.findByIdAndUpdate(e._id, { targetFloor: null }), e.doorDwellMs);
                }
            } else {
                if (state !== "OFF") state = "IDLE"; // Idle when not moving
            }

            // --- Sensor values (RO data) ---
            const ro = {
                motorTempC: clamp(40 + Math.random() * 15, 25, 120),
                ropeTensionN: clamp(800 + (Math.random() - 0.5) * 300, 50, 2000),
                loadKg: clamp(50 + Math.random() * 400, 0, 1200),
                imuX: (Math.random() - 0.5) * 0.2,
                imuY: (Math.random() - 0.5) * 0.2,
                imuZ: (Math.random() - 0.5) * 0.2,
                doorOpenPct,
                speedMps: state === "RUNNING" ? e.speedMps : 0
            };

            // --- Save updates ---
            await Elevator.findByIdAndUpdate(e._id, { currentFloor, state });
            await Snapshot.create({ elevatorId: e._id, ...ro });

            // --- Alerts ---
            if (ro.motorTempC > 90) {
                await Alert.create({ elevatorId: e._id, type: "Overheat", severity: "CRITICAL", message: `Temp ${ro.motorTempC}` });
            }

            // --- Send data to frontend ---
            io.emit("snapshot", { id: e._id, ts: now, state, currentFloor, targetFloor: e.targetFloor, isBlocked: e.isBlocked, ro });
        }
    }, 1000); // Run every 1 second
}
