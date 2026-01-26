import express from "express";
import {
	signup,
	login,
	logout,
	getMe,
} from "../controllers/auth.controller.js";
import { protectRoute } from "../middleware/protectRoute.js";

// Create a router
const router = express.Router();
// route for getting authenticated user details
// Protect route middleware to verify JWT token
router.get("/me", protectRoute, getMe);
// route for user signup
router.post("/signup", signup);
// route for user login
router.post("/login", login);
// route for user logout
router.post("/logout", logout);

// Export the router
export default router;
