export const signup = async (req, res) => {
	// Handle user signup
	res.json({ data: "You hit the signup endpoint" });
};

export const login = async (req, res) => {
	// Handle user login
	res.json({ data: "You hit the login endpoint" });
};

export const logout = async (req, res) => {
	// Handle user logout
	res.json({ data: "You hit the logout endpoint" });
};
