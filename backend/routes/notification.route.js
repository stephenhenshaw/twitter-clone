import express from "express";
import { protectRoute } from "../middleware/protectRoute.js";
import {
	deleteNotification,
	deleteNotifications,
	getNotifications,
} from "../controllers/notification.controller.js";

const router = express.Router();

router.get("/", protectRoute, getNotifications);
router.delete("/", protectRoute, deleteNotifications);
router.delete("/:id", protectRoute, deleteNotification); // This line defines a route for deleting a specific notification based on its ID. The route is protected by the protectRoute middleware, which ensures that only authenticated users can access it. The deleteNotification controller function will handle the logic for deleting the specified notification from the database and sending an appropriate response back to the client.

export default router;
