import Notification from "../models/notification.model.js";
import Post from "../models/post.model.js";
import User from "../models/user.model.js";
import { v2 as cloudinary } from "cloudinary";

export const createPost = async (req, res) => {
	try {
		const { text } = req.body; // Destructure text  from request body
		let { img } = req.body; // Destructure img from request body
		const userId = req.user._id.toString(); // Get user ID from authenticated user and convert to string

		const user = await User.findById(userId); // Find the user by ID
		if (!user) {
			return res.status(404).json({ message: "User not found" });
		}

		if (!text && !img) {
			return res
				.status(400)
				.json({ message: "Post cannot be empty. Text or image is required." });
		} // Check if both text and img are missing

		if (img) {
			// If img is provided, upload to Cloudinary
			const uploadResponse = await cloudinary.uploader.upload(img);
			img = uploadResponse.secure_url; // Get the secure URL of the uploaded image
		}

		const newPost = new Post({
			user: userId,
			text,
			img,
		}); // Create a new Post instance

		await newPost.save(); // Save the new post to the database
		res
			.status(201)
			.json({ message: "Post created successfully", post: newPost }); // Send success response with the new post
	} catch (error) {
		console.error("Error creating post:", error); // Log the error for debugging
		res.status(500).json({
			message: "Server error while creating post",
			error: error.message,
		}); // Send server error response
	}
}; // Function to create a new post

export const deletePost = async (req, res) => {
	// To be implemented
	try {
		const post = await Post.findById(req.params.id); // Find the post by ID from request parameters
		if (!post) {
			return res.status(404).json({ message: "Post not found" });
		}

		// Check if the authenticated user is the owner of the post
		if (post.user.toString() !== req.user._id.toString()) {
			return res
				.status(401)
				.json({ message: "You are not authorized to delete this post" });
		}

		// Delete the post from the database
		if (post.img) {
			// Delete image from Cloudinary
			const imgId = post.img.split("/").pop().split(".")[0]; // Extract public ID from image URL
			await cloudinary.uploader.destroy(imgId); // Delete image from Cloudinary
		}

		await Post.findByIdAndDelete(req.params.id);

		res.status(200).json({ message: "Post deleted successfully" }); // Send success response
	} catch (error) {
		console.log("Error in deletePost controller:", error);
		res.status(500).json({
			message: "Server error while deleting post",
			error: error.message,
		}); // Send server error response
	}
}; // Function to delete a post (to be implemented)

export const commentOnPost = async (req, res) => {
	try {
		const { text } = req.body; // Destructure text from request body
		const postId = req.params.id; // Get post ID from request parameters
		const userId = req.user._id; // Get user ID from authenticated user

		if (!text) {
			return res.status(400).json({ error: "Comment text is required" });
		}
		const post = await Post.findById(postId); // Find the post by ID
		if (!post) {
			return res.status(404).json({ error: "Post not found" });
		}

		const comment = {
			user: userId,
			text,
		};

		post.comments.push(comment); // Add the comment to the post's comments array
		await post.save(); // Save the updated post to the database
		res.status(200).json({ post }); // Send success response with the updated post
	} catch (error) {
		console.log("Error in commentOnPost controller:", error); // Log the error for debugging
		res.status(500).json({
			error: "Internal server error",
		}); // Send server error response
	}
}; // Function to comment on a post

export const likeUnlikePost = async (req, res) => {
	try {
		const userId = req.user._id; // Get user ID from authenticated user
		const { id: postId } = req.params; // Get post ID from request parameters

		const post = await Post.findById(postId); // Find the post by ID

		if (!post) {
			return res.status(404).json({ error: "Post not found" });
		} // Check if the user has already liked the post

		const userLikedPost = post.likes.includes(userId); // Check if the user has already liked the post

		if (userLikedPost) {
			// Unlike post
			await Post.updateOne({ _id: postId }, { $pull: { likes: userId } }); // Remove user ID from post's likes array
			await User.updateOne({ _id: userId }, { $pull: { likedPosts: postId } }); // Remove post ID from user's likedPosts array

			const updatedLikes = post.likes.filter(
				(id) => id.toString() !== userId.toString(),
			); // Get the updated likes array after unliking
			res.status(200).json(updatedLikes);
		} else {
			// Like post
			post.likes.push(userId); // Add user ID to post's likes array
			await User.updateOne({ _id: userId }, { $push: { likedPosts: postId } }); // Add post ID to user's likedPosts array
			await post.save(); // Save the updated post to the database

			const notification = new Notification({
				from: userId,
				to: post.user,
				type: "like",
			}); // Create a new notification for the post owner when their post is liked
			await notification.save(); // Save the notification to the database

			const updatedLikes = post.likes; // Get the updated likes array after liking
			res.status(200).json(updatedLikes); // Send success response with the updated likes array
		}
	} catch (error) {
		console.log("Error in likeUnlikePost controller: ", error);
		res.status(500).json({ error: "Internal server error" });
	}
}; // Function to like or unlike a post

export const getLikedPosts = async (req, res) => {
	const userId = req.params.id; // Get user ID from request parameters

	try {
		const user = await User.findById(userId); // Find the user by ID
		if (!user) return res.status(404).json({ error: "User not found" }); // Check if user exists

		const likedPosts = await Post.find({ _id: { $in: user.likedPosts } })
			.populate({
				path: "user",
				select: "-password",
			}) // Populate user field excluding password
			.populate({
				path: "comments.user",
				select: "-password",
			}); // Find posts that are in the user's likedPosts array and populate user and comments' user fields

		res.status(200).json(likedPosts); // Send success response with the liked posts
	} catch (error) {
		console.log("Error in getLikedPosts controller: ", error);
		res.status(500).json({ error: "Internal server error" });
	}
}; // Function to get all posts liked by a user

export const getAllPosts = async (req, res) => {
	try {
		// Fetch all posts from the database
		const posts = await Post.find()
			.sort({ createdAt: -1 }) // Sort posts by creation date in descending order
			.populate({
				path: "user",
				select: "-password",
			}) // Populate user field excluding password
			.populate({
				path: "comments.user",
				select: "-password",
			}); // Populate comments' user field excluding password

		if (posts.length === 0) {
			return res.status(200).json([]); // Return empty array if no posts found
		}

		res.status(200).json(posts); // Send success response with all posts
	} catch (error) {
		console.log("Error in getAllPosts controller:", error); // Log the error for debugging
		res.status(500).json({
			error: "Internal server error",
		}); // Send server error response
	}
}; // Function to get all posts

export const getFollowedPosts = async (req, res) => {
	try {
		const userId = req.user._id; // Get user ID from authenticated user
		const user = await User.findById(userId); // Find the user by ID
		if (!user) {
			// Check if user exists
			return res.status(404).json({ error: "User not found" });
		}

		const following = user.following; // Get the list of users the authenticated user is following

		const feedPosts = await Post.find({ user: { $in: following } })
			.sort({
				createdAt: -1,
			})
			.populate({
				path: "user",
				select: "-password",
			})
			.populate({
				path: "comments.user",
				select: "-password",
			}); // Find posts where the user field is in the list of followed users and sort by creation date in descending order, then populate user and comments' user fields

		res.status(200).json(feedPosts); // Send success response with the posts from followed users
	} catch (error) {
		console.log("Error in getFollowedPosts controller:", error); // Log the error for debugging
		res.status(500).json({
			error: "Internal server error",
		}); // Send server error response
	}
}; // Function to get posts from followed users (to be implemented)

export const getUserPosts = async (req, res) => {
	try {
		const { username } = req.params; // Get username from request parameters

		const user = await User.findOne({ username }); // Find the user by username

		if (!user) {
			return res.status(404).json({ error: "User not found" });
		} // Check if user exists

		const posts = await Post.find({ user: user._id }) // Find posts where the user field matches the user's ID
			.sort({ createdAt: -1 })
			.populate({
				path: "user",
				select: "-password",
			}) // Find posts where the user field matches the user's ID and sort by creation date in descending order, then populate user field excluding password
			.populate({
				path: "comments.user",
				select: "-password",
			}); // Populate comments' user field excluding password

		res.status(200).json(posts); // Send success response with the user's posts
	} catch (error) {
		console.log("Error in getUserPosts controller:", error); // Log the error for debugging
		res.status(500).json({
			error: "Internal server error",
		}); // Send server error response
	}
}; // Function to get posts of a specific user
