import User from "../models/user.model.js";
import jwt from "jsonwebtoken";

export const protectRoute = async (req, res, next) => {
	console.log("Inside protectRoute middleware");
	try {
		// Get token from cookies
		const token = req.cookies.jwt;
		// If no token found
		if (!token) {
			return res.status(401).json({ error: "Unauthorized: No token provided" });
		}
		// Verify token
		const decoded = jwt.verify(token, process.env.JWT_SECRET);

		// If token is invalid
		if (!decoded) {
			return res.status(401).json({ error: "Unauthorized: Invalid token" });
		}
		// Attach user to request object
		// Do not send password field
		const user = await User.findById(decoded.userId).select("-password");

		// If user not found
		if (!user) {
			return res.status(404).json({ error: "User  not found" });
		}

		// Attach user to request object
		req.user = user;

		next(); // Proceed to the next middleware or route handler
	} catch (error) {
		console.log("Error in protectRoute middleware", error.message);
		res.status(500).json({ error: "Internal Server Error" });
	}
};
