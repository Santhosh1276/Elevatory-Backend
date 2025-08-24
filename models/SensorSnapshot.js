// models/SensorSnapshot.js
import mongoose from "mongoose";

// Define snapshot schema (Read-only telemetry data)
const SnapshotSchema = new mongoose.Schema({
    elevatorId: { type: mongoose.Schema.Types.ObjectId, ref: "Elevator" }, // Link to elevator
    motorTempC: Number,          // Motor temperature
    ropeTensionN: Number,        // Rope tension
    loadKg: Number,              // Load weight
    imuX: Number, imuY: Number, imuZ: Number, // IMU sensor values
    doorOpenPct: Number,         // Door % open
    speedMps: Number,            // Current speed
}, { timestamps: true });

export default mongoose.model("SensorSnapshot", SnapshotSchema);
