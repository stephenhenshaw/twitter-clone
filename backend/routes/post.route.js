import express from "express";
import { protectRoute } from "../middleware/protectRoute.js";
import {
	commentOnPost,
	createPost,
	deletePost,
	getAllPosts,
	getFollowedPosts,
	getLikedPosts,
	getUserPosts,
	likeUnlikePost,
} from "../controllers/post.controller.js";

const router = express.Router(); // create a router instance

router.get("/all", protectRoute, getAllPosts); // get all posts
router.get("/following", protectRoute, getFollowedPosts); // get posts from followed users
router.get("/likes/:id", protectRoute, getLikedPosts); // get likes of a post
router.get("/user/:username", protectRoute, getUserPosts); // get posts of a specific user
router.post("/create", protectRoute, createPost); // create a new post
router.post("/like/:id", protectRoute, likeUnlikePost); // like or unlike a post
router.post("/comment/:id", protectRoute, commentOnPost);
router.delete("/:id", protectRoute, deletePost); // delete a post

export default router;
