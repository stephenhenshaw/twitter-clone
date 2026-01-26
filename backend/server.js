import express from "express";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.route.js";
import connectMongoDB from "./db/connectMongoDB.js";
import cookieParser from "cookie-parser";

// Load environment variables from .env file
dotenv.config();

// Create an Express application
const app = express();
// Set the port from environment variables or default to 5000
const PORT = process.env.PORT || 5000;

// Call middleware
// A function that runs between request and response
// Helps to parse req.body
app.use(express.json());
// Middleware to parse URL-encoded bodies - form submissions
app.use(express.urlencoded({ extended: true }));

// Middleware to parse cookies
app.use(cookieParser());

// Middleware to parse JSON bodies
app.use("/api/auth", authRoutes);

// Listen on port 5000
app.listen(PORT, () => {
	console.log(`Server is running on port ${PORT}`);
	connectMongoDB();
});
