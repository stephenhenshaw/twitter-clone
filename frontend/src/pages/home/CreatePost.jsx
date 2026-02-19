import { CiImageOn } from "react-icons/ci";
import { BsEmojiSmileFill } from "react-icons/bs";
import { useRef, useState } from "react";
import { IoCloseSharp } from "react-icons/io5";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

// This component allows users to create a new post with text and an optional image. It includes a textarea for inputting the post content, an image upload button, and a submit button. The component also handles image preview and removal before submission. Error handling and loading state are included for better user experience.
const CreatePost = () => {
	const [text, setText] = useState(""); // State to hold the text content of the post
	const [img, setImg] = useState(null); // State to hold the image data (as a base64 string) for previewing the uploaded image
	const imgRef = useRef(null); // Ref to access the hidden file input element for image upload

	const { data: authUser } = useQuery({ queryKey: ["authUser"] }); // Fetching authenticated user data
	const queryClient = useQueryClient(); // Accessing the query client to manage and invalidate queries related to user data

	const {
		mutate: createPost,
		isPending,
		isError,
		error,
	} = useMutation({
		mutationFn: async ({ text, img }) => {
			// Replace this with your API call to create a post
			// Example: await api.createPost({ text, img });
			try {
				const res = await fetch("/api/posts/create", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({ text, img }),
				});
				const data = await res.json();
				if (!res.ok) {
					throw new Error("Failed to create post", data.error);
				}
				return data;
			} catch (error) {
				throw new Error(error || "An error occurred while creating the post");
			}
		},
		onSuccess: () => {
			setText(""); // Clear the text input after successful post creation
			setImg(null); // Clear the image preview after successful post creation
			toast.success("Post created successfully!"); // Show a success message to the user
			queryClient.invalidateQueries({ queryKey: ["posts"] }); // Invalidate the posts query to refetch the updated list of posts
		},
	});

	const handleSubmit = (e) => {
		e.preventDefault();
		createPost({ text, img });
	}; // Function to handle form submission when the user clicks the "Post" button. It prevents the default form submission behavior and calls the CreatePost function with the current text and image data.

	const handleImgChange = (e) => {
		const file = e.target.files[0];
		if (file) {
			const reader = new FileReader();
			reader.onload = () => {
				setImg(reader.result);
			};
			reader.readAsDataURL(file);
		}
	}; // Function to handle changes in the file input when a user selects an image. It reads the selected file and converts it to a base64 string for previewing the image in the UI.

	return (
		<div className="flex p-4 items-start gap-4 border-b border-gray-700">
			<div className="avatar">
				<div className="w-8 rounded-full">
					<img src={authUser.profileImg || "/avatar-placeholder.png"} />
				</div>
			</div>
			<form className="flex flex-col gap-2 w-full" onSubmit={handleSubmit}>
				<textarea
					className="textarea w-full p-0 text-lg resize-none border-none focus:outline-none  border-gray-800"
					placeholder="What is happening?!"
					value={text}
					onChange={(e) => setText(e.target.value)}
				/>
				{img && (
					<div className="relative w-72 mx-auto">
						<IoCloseSharp
							className="absolute top-0 right-0 text-white bg-gray-800 rounded-full w-5 h-5 cursor-pointer"
							onClick={() => {
								setImg(null);
								imgRef.current.value = null;
							}}
						/>
						<img
							src={img}
							className="w-full mx-auto h-72 object-contain rounded"
						/>
					</div>
				)}

				<div className="flex justify-between border-t py-2 border-t-gray-700">
					<div className="flex gap-1 items-center">
						<CiImageOn
							className="fill-primary w-6 h-6 cursor-pointer"
							onClick={() => imgRef.current.click()}
						/>
						<BsEmojiSmileFill className="fill-primary w-5 h-5 cursor-pointer" />
					</div>
					<input
						type="file"
						accept="image/*"
						hidden
						ref={imgRef}
						onChange={handleImgChange}
					/>
					<button className="btn btn-primary rounded-full btn-sm text-white px-4">
						{isPending ? "Posting..." : "Post"}
					</button>
				</div>
				{isError && (
					<div className="text-red-500">
						{error.message || "An error occurred while creating the post."}
					</div>
				)}
			</form>
		</div>
	);
}; // End of CreatePost component
export default CreatePost;
