import mongoose from "mongoose";

// Function to connect to MongoDB
const connectMongoDB = async () => {
	try {
		console.log("Attempting to connect to MongoDB...");
		// Connect to MongoDB using the connection string from environment variables
		const conn = await mongoose.connect(process.env.MONGO_URI);
		// Log the successful connection
		console.log(`MongoDB Connected: ${conn.connection.host}`);
	} catch (error) {
		// Log any connection errors
		console.error(`Error connecting to MongoDB:, ${error.message}`);
		// Exit process with failure
		process.exit(1);
	}
};

// Export the connectMongoDB function
export default connectMongoDB;
