import mongoose from "mongoose";

// Define the Notification schema
const notificationSchema = new mongoose.Schema(
	{
		// Reference to the User who triggered the notification
		from: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
		// Reference to the User who receives the notification
		to: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
		// Type of notification: 'follow' or 'like'
		type: { type: String, required: true, enum: ["follow", "like"] },
		read: { type: Boolean, default: false }, // Whether the notification has been read
	},
	{ timestamps: true }, // Automatically manage createdAt and updatedAt fields
);
// Create the Notification model
const Notification = mongoose.model("Notification", notificationSchema);
// Export the model
export default Notification;
