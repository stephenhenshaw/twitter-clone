import express from "express";
import { protectRoute } from "../middleware/protectRoute.js";
import {
	followUnfollowUser,
	getSuggestedUsers,
	getUserProfile,
	updateUser,
} from "../controllers/user.controller.js";

// create a router instance
const router = express.Router();

// Protected route handlers
// If not authenticated, the protectRoute middleware will block access
router.get("/profile/:username", protectRoute, getUserProfile);
router.get("/suggested", protectRoute, getSuggestedUsers);
router.post("/follow/:id", protectRoute, followUnfollowUser);
router.post("/update", protectRoute, updateUser);

// export the router
export default router;
