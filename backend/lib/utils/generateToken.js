import jwt from "jsonwebtoken";

// Generate JWT token and set it in HTTP-only cookie
export const generateTokenAndSetCookie = (userId, res) => {
	// Generate JWT token
	const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
		expiresIn: "15d", // Token valid for 15 days
	});

	// Set token in HTTP-only cookie
	res.cookie("jwt", token, {
		httpOnly: true, // Prevent XSS attacks, not accessible via JavaScript, cross-site scripting attacks
		secure: process.env.NODE_ENV !== "development", // Use secure cookies in production
		sameSite: "strict", // Prevent CSRF attacks, cross-site request forgery attacks
		maxAge: 15 * 24 * 60 * 60 * 1000, // Cookie valid for 15 days in ms
	});
};
