// Import necessary packages
import bcrypt from "bcryptjs";
import { v2 as cloudinary } from "cloudinary";

// Import User model
import Notification from "../models/notification.model.js";
import User from "../models/user.model.js";

export const getUserProfile = async (req, res) => {
	// Logic to get user profile by username
	const { username } = req.params;
	console.log("Fetching profile for username:", username);

	try {
		// Fetch user profile from the database without password
		const user = await User.findOne({ username }).select("-password");
		console.log("User profile found:", user);
		// Check if user exists
		if (!user) return res.status(404).json({ message: "User not found" });
		// Return user profile if found
		res.status(200).json({ user });
	} catch (error) {
		// Handle any errors that occur during the process
		res.status(500).json({ message: "Server error", error: error.message });
		console.log("Error fetching user profile:", error.message);
	}
};

export const followUnfollowUser = async (req, res) => {
	try {
		const { id } = req.params; // ID of the user to follow/unfollow
		const userToModify = await User.findById(id); // User to be followed/unfollowed
		const currentUser = await User.findById(req.user._id); // Currently logged-in user

		// Check if the user to modify is yourself
		if (id === req.user._id.toString()) {
			return res
				.status(400)
				.json({ error: "You cannot follow/unfollow yourself" });
		}

		if (!userToModify || !currentUser) {
			return res.status(400).json({ error: "User not found" });
		}

		const isFollowing = currentUser.following.includes(id); // Check if already following

		if (isFollowing) {
			// Unfollow the user
			await User.findByIdAndUpdate(id, {
				$pull: { followers: req.user._id },
			}); // Remove current user from followers of the user to modify
			await User.findByIdAndUpdate(req.user._id, {
				$pull: { following: id },
			}); // Remove the user to modify from current user's following
			// TODO: return the id of the user as a response
			res.status(200).json({ message: "User unfollowed successfully" });
		} else {
			// Follow the user
			await User.findByIdAndUpdate(id, {
				$push: { followers: req.user._id },
			}); // Add current user to followers of the user to modify
			await User.findByIdAndUpdate(req.user._id, {
				$push: { following: id },
			}); // Add the user to modify to current user's following
			// Send notification to the followed user
			// Create a new notification document
			const newNotification = new Notification({
				type: "follow",
				from: req.user._id,
				to: userToModify._id,
			});
			// Save the new notification to the database
			await newNotification.save();
			// Respond with success message
			// TODO: return the id of the user as a response
			res.status(200).json({ message: "User followed successfully" });
		}
	} catch (error) {
		// Handle any errors that occur during the process
		console.log("Error in followUnfollowUser:", error.message);
		res.status(500).json({ message: "Server error", error: error.message });
	}
};

export const getSuggestedUsers = async (req, res) => {
	try {
		const userId = req.user._id; // Get the current user's ID from the request

		const usersFollowedByMe = await User.findById(userId).select("following"); // Get the list of users the current user is following

		// Aggregate to find users not followed by the current user
		const users = await User.aggregate([
			{
				$match: {
					_id: { $ne: userId }, // Exclude current user
				},
			},
			{ $sample: { size: 10 } }, // Randomly select 10 users
		]);

		// Filter out users already followed by the current user
		const filteredUsers = users.filter((user) => {
			// Check if the user's ID is not in the following list
			return !usersFollowedByMe.following.includes(user._id);
		});
		const suggestedUsers = filteredUsers.slice(0, 4); // Limit to 4 users

		suggestedUsers.forEach((user) => {
			user.password = null;
		}); // Remove password field for security

		res.status(200).json({ users: suggestedUsers }); // Return the suggested users as a JSON response
	} catch (error) {
		// Handle any errors that occur during the process
		console.log("Error in getSuggestedUsers:", error.message);
		res.status(500).json({ error: error.message });
	}
};

export const updateUser = async (req, res) => {
	// Logic to update user profile
	const { fullName, email, username, currentPassword, newPassword, bio, link } =
		req.body; // Get fields from request body

	let { profileImg, coverImg } = req.body; // Get profile and cover images from request body

	const userId = req.user._id; // Get the current user's ID from the request

	try {
		let user = await User.findById(userId); // Find the user by ID
		if (!user) return res.status(404).json({ message: "User not found" });

		if (
			(!newPassword && currentPassword) ||
			(!currentPassword && newPassword)
		) {
			return res.status(400).json({
				error: "Please provide both current password and new password",
			});
		} // Validate and update password if provided

		if (currentPassword && newPassword) {
			const isMatch = await bcrypt.compare(currentPassword, user.password); // Check if current password matches
			if (!isMatch)
				return res.status(400).json({ error: "Current password is incorrect" });
			if (newPassword.length < 6) {
				return res
					.status(400)
					.json({ error: "Password must be at least 6 characters long" });
			} // Validate new password length

			// Hash the new password before saving
			const salt = await bcrypt.genSalt(10);

			user.password = await bcrypt.hash(newPassword, salt); // Update user's password
		}

		if (profileImg) {
			if (user.profileImg) {
				// https://res.cloudinary.com/dyfqon1v6/image/upload/v1712997552/zmxorcxexpdbh8r0bkjb.png
				await cloudinary.uploader.destroy(
					user.profileImg.split("/").pop().split(".")[0],
				); // Delete the old profile image from Cloudinary
			}

			const uploadedResponse = await cloudinary.uploader.upload(profileImg); // Upload new profile image to Cloudinary
			profileImg = uploadedResponse.secure_url; // Get the secure URL of the uploaded image
		}

		if (coverImg) {
			if (user.coverImg) {
				await cloudinary.uploader.destroy(
					user.coverImg.split("/").pop().split(".")[0],
				); // Delete the old cover image from Cloudinary
			}

			const uploadedResponse = await cloudinary.uploader.upload(coverImg); // Upload new cover image to Cloudinary
			coverImg = uploadedResponse.secure_url; // Get the secure URL of the uploaded image
		}

		// Update user fields if provided
		user.fullName = fullName || user.fullName;
		user.email = email || user.email;
		user.username = username || user.username;
		user.bio = bio || user.bio;
		user.link = link || user.link;
		user.profileImg = profileImg || user.profileImg;
		user.coverImg = coverImg || user.coverImg;

		user = await user.save(); // Save the updated user to the database

		// password should be null in response
		user.password = null;

		return res.status(200).json(user);
	} catch (error) {
		console.log("Error in updateUser: ", error.message);
		res.status(500).json({ error: error.message });
	}
};
