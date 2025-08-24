// models/CommandLog.js
import mongoose from "mongoose";

// Logs of commands sent to elevator
const CommandSchema = new mongoose.Schema({
    elevatorId: { type: mongoose.Schema.Types.ObjectId, ref: "Elevator" },
    type: String,                // START, STOP, CALL, BLOCK, etc.
    payload: Object,             // Command details (like floor number)
    status: String,              // ACCEPTED, REJECTED, DONE
}, { timestamps: true });

export default mongoose.model("CommandLog", CommandSchema);
