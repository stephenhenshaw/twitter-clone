import express from "express";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.routes.js";
import connectMongoDB from "./db/connectMongoDB.js";

// Load environment variables from .env file
dotenv.config();

// Create an Express application
const app = express();
// Set the port from environment variables or default to 5000
const PORT = process.env.PORT || 5000;

// Middleware to parse JSON bodies
app.use("/api/auth", authRoutes);

// Listen on port 5000
app.listen(PORT, () => {
	console.log(`Server is running on port ${PORT}`);
	connectMongoDB();
});

// Export the app for use in other modules
export default app;
