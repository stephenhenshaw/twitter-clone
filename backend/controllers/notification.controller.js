import Notification from "../models/notification.model.js"; // This line imports the Notification model, which is likely a Mongoose model representing the notifications collection in the database. This model will be used to interact with the notifications data, such as fetching and deleting notifications.

export const getNotifications = async (req, res) => {
	try {
		const userId = req.user._id; // Assuming the authenticated user's ID is available in req.user

		const notifications = await Notification.find({ to: userId }).populate({
			path: "from",
			select: "username profileImg",
		}); // This line queries the database for notifications that are directed to the authenticated user (using their ID). It also populates the "from" field of the notifications with the name and profile image of the sender.

		await Notification.updateMany({ to: userId }, { read: true }); // This line updates all notifications directed to the authenticated user by setting their "read" status to true, indicating that they have been read.

		res.status(200).json({
			success: true,
			notifications,
		}); // This line sends a JSON response back to the client with a success status and the list of notifications that were fetched from the database.
	} catch (error) {
		console.log("Error in getNotifications function:", error.message); // This line logs any errors that occur during the execution of the getNotifications function to the console, providing insight into what went wrong.
		res.status(500).json({
			success: false,
			error: "Internal Server Error",
		}); // This line sends a JSON response back to the client with a failure status and an error message if an error occurs during the execution of the getNotifications function.
	}
}; // This function will handle the logic for fetching notifications for the authenticated user. It will likely involve querying the database for notifications that are associated with the user's ID and returning them in the response.

export const deleteNotifications = async (req, res) => {
	try {
		const userId = req.user._id; // Assuming the authenticated user's ID is available in req.user

		await Notification.deleteMany({ to: userId }); // This line deletes all notifications directed to the authenticated user from the database.

		res.status(200).json({
			success: true,
			message: "Notifications deleted successfully",
		}); // This line sends a JSON response back to the client with a success status and a message indicating that the notifications were deleted successfully.
	} catch (error) {
		console.log("Error in deleteNotifications function:", error.message); // This line logs any errors that occur during the execution of the deleteNotifications function to the console, providing insight into what went wrong.
		res.status(500).json({
			success: false,
			error: "Internal Server Error",
		}); // This line sends a JSON response back to the client with a failure status and an error message if an error occurs during the execution of the deleteNotifications function.
	}
}; // This function will handle the logic for deleting notifications for the authenticated user. It will likely involve identifying which notifications to delete (possibly based on request parameters or body) and then performing the deletion in the database, followed by sending an appropriate response back to the client.

export const deleteNotification = async (req, res) => {
	try {
		const notificationId = req.params.id; // This line extracts the notification ID from the request parameters, which is expected to be passed in the URL when making a request to delete a specific notification.

		const userId = req.user._id; // Assuming the authenticated user's ID is available in req.user

		const notification = await Notification.findById(notificationId); // This line queries the database to find the notification with the specified ID.

		if (!notification) {
			return res.status(404).json({
				success: false,
				error: "Notification not found",
			}); // This block checks if the notification was found in the database. If it wasn't, it sends a JSON response back to the client with a failure status and an error message indicating that the notification was not found.
		}

		if (!notification.to.toString() === userId.toString()) {
			return res.status(403).json({
				success: false,
				error: "You are not allowed to delete this notification",
			}); // This block checks if the notification is directed to the authenticated user by comparing the "to" field of the notification with the user's ID. If they do not match, it sends a JSON response back to the client with a failure status and an error message indicating that the user is unauthorized to delete this notification.
		}

		await Notification.findByIdAndDelete(notificationId); // This line deletes the notification with the specified ID from the database.

		res.status(200).json({
			success: true,
			message: "Notification deleted successfully",
		}); // This line sends a JSON response back to the client with a success status and a message indicating that the notification was deleted successfully.
	} catch (error) {
		console.log("Error in deleteNotification function:", error.message); // This line logs any errors that occur during the execution of the deleteNotification function to the console, providing insight into what went wrong.
		res.status(500).json({
			success: false,
			error: "Internal Server Error",
		}); // This line sends a JSON response back to the client with a failure status and an error message if an error occurs during the execution of the deleteNotification function.
	}
}; // This function will handle the logic for deleting a specific notification based on its ID. It will likely involve extracting the notification ID from the request parameters, performing the deletion in the database, and then sending an appropriate response back to the client.
