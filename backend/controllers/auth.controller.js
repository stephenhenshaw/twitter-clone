import { generateTokenAndSetCookie } from "../lib/utils/generateToken.js";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";

export const signup = async (req, res) => {
	// Handle user signup

	try {
		// Validate input
		const { fullName, username, email, password } = req.body; // Destructure user input from request body
		// Email validation
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Simple regex for email validation
		if (!emailRegex.test(email)) {
			return res.status(400).json({ error: "Invalid email format" });
		}
		// Check for existing username and email
		const existingUser = await User.findOne({ username }); // Check if username already exists
		if (existingUser) {
			return res.status(400).json({ error: "Username is already taken" });
		}
		const existingEmail = await User.findOne({ email }); // Check if email already exists
		if (existingEmail) {
			return res.status(400).json({ error: "Email is already taken" });
		}

		// Password validation
		if (password.length < 6) {
			return res
				.status(400)
				.json({ error: "Password must be at least 6 characters long" });
		}

		// Hash password
		// Generate salt and hash the password
		const salt = await bcrypt.genSalt(10);
		const hashedPassword = await bcrypt.hash(password, salt);
		// Create new user
		const newUser = new User({
			fullName,
			username,
			email,
			password: hashedPassword,
		});
		// Save new user and generate token
		if (newUser) {
			// Generate token and set cookie
			generateTokenAndSetCookie(newUser._id, res);
			// Save user to database
			await newUser.save();
			// Respond with user details
			// Exclude password from response
			res.status(201).json({
				_id: newUser._id,
				fullName: newUser.fullName,
				username: newUser.username,
				email: newUser.email,
				followers: newUser.followers,
				following: newUser.following,
				profileImg: newUser.profileImg,
				coverImg: newUser.coverImg,
				message: "User registered successfully",
			});
		} else {
			// Invalid user data
			res.status(400).json({ error: "Invalid user data" });
		}
	} catch (error) {
		// Log the error for debugging
		console.log("Error in signup controller", error.message);
		// Handle server error
		res.status(500).json({ error: "Internal Server Error" });
	}
};

export const login = async (req, res) => {
	try {
		// Handle user login
		const { username, password } = req.body; // Destructure user input from request body
		// Find user by username
		const user = await User.findOne({ username });
		// Check if user exists and password matches
		const isPasswordCorrect = await bcrypt.compare(
			password,
			user?.password || "",
		);
		if (!user || !isPasswordCorrect) {
			return res.status(400).json({ error: "Invalid username or password" });
		}
		// Generate token and set cookie
		generateTokenAndSetCookie(user._id, res);
		// Respond with user details
		// Exclude password from response
		res.status(200).json({
			_id: user._id,
			fullName: user.fullName,
			username: user.username,
			email: user.email,
			followers: user.followers,
			following: user.following,
			profileImg: user.profileImg,
			coverImg: user.coverImg,
			message: "User logged in successfully",
		});
	} catch (error) {
		// Log the error for debugging
		console.log("Error in login controller", error.message);
		// Handle server error
		res.status(500).json({ error: "Internal Server Error" });
	}
};

export const logout = async (req, res) => {
	// Handle user logout
	try {
		// Invalidate the JWT cookie by setting it to an empty value and expiring it immediately
		res.cookie("jwt", "", { maxAge: 0 });
		// Respond with success message
		res.status(200).json({ message: "User logged out successfully" });
	} catch (error) {
		// Log the error for debugging
		console.log("Error in logout controller", error.message);
		// Handle server error
		res.status(500).json({ error: "Internal Server Error" });
	}
};

// Get authenticated user details
export const getMe = async (req, res) => {
	try {
		// Fetch user details from database using user ID from request object
		const user = await User.findById(req.user._id).select("-password");
		// Respond with user details
		res.status(200).json(user);
	} catch (error) {
		// Log the error for debugging
		console.log("Error in getMe controller", error.message);
		// Handle server error
		res.status(500).json({ error: "Internal Server Error" });
	}
};
