import express from "express";
import { signup, login, logout } from "../controllers/auth.controller.js";

// Create a router
const router = express.Router();

// route for user signup
router.post("/signup", signup);

// route for user login
router.post("/login", login);

// route for user logout
router.post("/logout", logout);

// Export the router
export default router;
