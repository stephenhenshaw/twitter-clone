import mongoose from "mongoose";

// Define the Post schema
const postSchema = new mongoose.Schema(
	{
		user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, // Reference to the User model
		text: { type: String }, // Text content of the post
		img: { type: String }, // Image URL associated with the post
		likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // Array of User references who liked the post
		comments: [
			{
				text: { type: String, required: true }, // Text content of the comment
				user: {
					type: mongoose.Schema.Types.ObjectId,
					ref: "User", // Reference to the User model
					required: true,
				},
			},
		], // Array of comments on the post
	},
	{ timestamps: true },
);

const Post = mongoose.model("Post", postSchema); // Create the Post model using the schema

export default Post;
