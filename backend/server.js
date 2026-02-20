// Import necessary packages
import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

// Import route handlers
import authRoutes from "./routes/auth.route.js";
import userRoutes from "./routes/user.route.js";
import postRoutes from "./routes/post.route.js";
import notificationRoutes from "./routes/notification.route.js";
import { v2 as cloudinary } from "cloudinary";

// Import database connection function - utility function to connect to MongoDB
import connectMongoDB from "./db/connectMongoDB.js";

// Load environment variables from .env file
dotenv.config();

// Configure Cloudinary with credentials from environment variables
cloudinary.config({
	cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
	api_key: process.env.CLOUDINARY_API_KEY,
	api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Create an instance of the Express application
const app = express();
// Define the port on which the server will listen, using an environment variable or defaulting to 5000
const PORT = process.env.PORT || 5000;

app.use(express.json({ limit: "5mb" })); // to parse req.body
// limit shouldn't be too high to prevent DOS
app.use(express.urlencoded({ extended: true })); // to parse form data(urlencoded)

// Middleware to parse cookies
app.use(cookieParser());

// Middleware to parse JSON bodies
app.use("/api/auth", authRoutes);
// User routes
app.use("/api/users", userRoutes);
// Post routes
app.use("/api/posts", postRoutes);
// Notification routes
app.use("/api/notifications", notificationRoutes);

// Listen on port 5000
app.listen(PORT, () => {
	console.log(`Server is running on port ${PORT}`);
	connectMongoDB();
});
