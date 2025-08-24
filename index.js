// index.js
import express from "express";            // Import Express framework
import mongoose from "mongoose";          // Import Mongoose (MongoDB ODM)
import http from "http";                  // Native Node HTTP server
import { Server } from "socket.io";       // Socket.IO for real-time updates
import cors from "cors";
import dotenv from "dotenv";

// Import routes and simulation
import elevatorsRouter from "./routes/elevators.js";
import { startSimulation } from "./sim/engine.js";

const app = express();// Create Express app
dotenv.config(); // Load environment variables
app.use(express.json()); // Middleware: parse JSON requests
app.use(cors());

app.use("/api/elevators", elevatorsRouter); // Mount elevator routes under /api/elevators

// Create HTTP + WebSocket server
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } }); // Allow all origins for dev
const port = process.env.PORT ?? 4000
const mongo_url = process.env.MONGODB_URL 

// Connect to MongoDB   "mongodb://localhost:27017/iot_elevator"
mongoose.connect(mongo_url)
    .then(() => {
        console.log("✅ MongoDB connected");
        startSimulation(io);                  // Start simulation loop
        server.listen(port, () => console.log("🚀 Server running on 4000"));
    })
    .catch(err => console.error("❌ MongoDB Error:", err));
