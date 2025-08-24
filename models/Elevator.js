// models/Elevator.js
import mongoose from "mongoose";
import { type } from "os";

// Define Elevator schema
const ElevatorSchema = new mongoose.Schema({
    name: { type: String, unique: true },   // Elevator name/ID
    totalFloors: { type: Number, default: 5 }, // G+4 building
    currentFloor: { type: Number, default: 0 }, // Start at ground floor
    targetFloor: { type: Number, default: null }, // Requested floor
    state: { type: String, enum: ["RUNNING", "ERROR", "OFF", "IDLE"], default: "IDLE" },
    isBlocked: { type: Boolean, default: false }, // Block/unblock remotely
    mode: { type: String, enum: ["NORMAL", "INSPECTION", "FIRE_SERVICE"], default: "NORMAL" },
    doorDwellMs: { type: Number, default: 3000 }, // Door open time (ms)
    fanSpeedPct: { type: Number, default: 0 }, // Fan speed %
    speedMps: { type: Number, default: 1.0 }, // Elevator speed m/s
    rc:{type : Boolean}
}, { timestamps: true }); // createdAt, updatedAt fields

// Export model
export default mongoose.model("Elevator", ElevatorSchema);
