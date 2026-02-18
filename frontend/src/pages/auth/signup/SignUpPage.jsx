// This is the SignUpPage component, which is responsible for rendering the sign-up form and handling the user registration process. It uses React's useState hook to manage the form data and the useMutation hook from @tanstack/react-query to handle the asynchronous sign-up operation. The form includes fields for email, username, full name, and password, and it displays appropriate error messages if the sign-up process fails. Additionally, it provides a link to the login page for users who already have an account.
import { Link } from "react-router-dom"; // This import statement is used to import the Link component from the react-router-dom library. The Link component is used to create navigational links in a React application that uses React Router for client-side routing. In this case, it is used to create a link to the login page for users who already have an account.
import { useState } from "react"; // This import statement is used to import the useState hook from the React library. The useState hook is a built-in hook that allows you to add state to functional components in React. In this component, it is used to manage the form data for the sign-up form, including the email, username, full name, and password fields.

import XSvg from "../../../components/svgs/X"; // This import statement is used to import the XSvg component from the specified path. The XSvg component is likely a custom SVG component that is used in the SignUpPage component to display an SVG image, possibly as part of the page's design or branding.

// These import statements are used to import specific icons from the react-icons library. The MdOutlineMail icon is imported from the Material Design icons, the FaUser icon is imported from the Font Awesome icons, the MdPassword icon is imported from the Material Design icons, and the MdDriveFileRenameOutline icon is imported from the Material Design icons. These icons are likely used in the sign-up form to visually represent the corresponding input fields (email, username, full name, and password).
import { MdOutlineMail } from "react-icons/md";
import { FaUser } from "react-icons/fa";
import { MdPassword } from "react-icons/md";
import { MdDriveFileRenameOutline } from "react-icons/md";

import { useMutation } from "@tanstack/react-query"; // This import statement is used to import the useMutation hook from the @tanstack/react-query library. The useMutation hook is a powerful tool for handling asynchronous operations in React applications, particularly for performing mutations (such as creating, updating, or deleting data). In this component, it is used to handle the sign-up process by sending a POST request to the backend API when the user submits the sign-up form.
import { toast } from "react-hot-toast"; // This import statement is used to import the toast function from the react-hot-toast library. The toast function is used to display toast notifications in a React application. In this component, it is likely used to show error messages or success messages to the user during the sign-up process, providing feedback on the outcome of their actions.

const SignUpPage = () => {
	const [formData, setFormData] = useState({
		email: "",
		username: "",
		fullName: "",
		password: "",
	}); // This line of code initializes a state variable called formData using the useState hook. The formData state is an object that contains four properties: email, username, fullName, and password. Each property is initialized with an empty string. This state will be used to store the values entered by the user in the sign-up form fields.

	const { mutate, isError, isPending, error } = useMutation({
		mutationFn: async ({ email, username, fullName, password }) => {
			try {
				const res = await fetch("/api/auth/signup", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({ email, username, fullName, password }),
				});

				const data = await res.json();

				if (!res.ok) {
					throw new Error(
						data.error || "Failed to create account. Please try again.",
					);
				}
				console.log(data);
				return data;
			} catch (error) {
				console.error("Error signing up:", error);
				throw error;
			}
		},
		onSuccess: () => {
			toast.success("Account created successfully! Please log in.");
		},
	}); // This block of code uses the useMutation hook to define a mutation for the sign-up process. The mutationFn is an asynchronous function that takes an object with email, username, fullName, and password properties as an argument. It sends a POST request to the /api/auth/signup endpoint with the form data in the request body. If the response contains an error, it throws an error with the message from the response. If the sign-up is successful, it returns the response data. If any error occurs during the process, it catches the error and displays a toast notification with the error message.

	const handleSubmit = (e) => {
		e.preventDefault(); // this will prevent the default form submission behavior, which would cause a page reload. Instead, you can handle the form submission in this function, such as by sending the form data to your backend API to create a new user account.
		mutate(formData); // this will call the mutate function from the useMutation hook, passing in the formData as the argument. The mutate function will then execute the mutationFn defined in the useMutation hook, which will send a POST request to the /api/auth/signup endpoint with the form data to create a new user account.
	}; // This function is the event handler for the form submission. It prevents the default form submission behavior and calls the mutate function with the current formData to initiate the sign-up process.

	const handleInputChange = (e) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
	}; // This function is the event handler for changes in the input fields of the form. It takes the event object as an argument and updates the formData state by creating a new object that spreads the existing formData and updates the specific field that changed based on the name attribute of the input element. This allows the formData state to always reflect the current values entered by the user in the form fields.

	return (
		<div className="max-w-7xl mx-auto flex h-screen px-10">
			<div className="flex-1 hidden lg:flex items-center  justify-center">
				<XSvg className="lg:w-2/3 fill-white" />
			</div>
			<div className="flex-1 flex flex-col justify-center items-center">
				<form className="flex gap-4 flex-col" onSubmit={handleSubmit}>
					<XSvg className="w-24 lg:hidden fill-white" />
					<h1 className="text-4xl font-extrabold text-white">Join today.</h1>
					<label className="input input-bordered rounded flex items-center gap-2">
						<MdOutlineMail />
						<input
							type="email"
							className="grow"
							placeholder="Email"
							name="email"
							onChange={handleInputChange}
							value={formData.email}
						/>
					</label>

					<label className="input input-bordered rounded flex items-center gap-2">
						<FaUser />
						<input
							type="text"
							className="grow "
							placeholder="Username"
							name="username"
							onChange={handleInputChange}
							value={formData.username}
						/>
					</label>

					<label className="input input-bordered rounded flex items-center gap-2">
						<MdDriveFileRenameOutline />
						<input
							type="text"
							className="grow"
							placeholder="Full Name"
							name="fullName"
							onChange={handleInputChange}
							value={formData.fullName}
						/>
					</label>

					<label className="input input-bordered rounded flex items-center gap-2">
						<MdPassword />
						<input
							type="password"
							className="grow"
							placeholder="Password"
							name="password"
							onChange={handleInputChange}
							value={formData.password}
						/>
					</label>
					<button className="btn rounded-full btn-primary text-white">
						{isPending ? "Loading..." : "Sign up"}
					</button>
					{isError && <p className="text-red-500">{error.message}</p>}
				</form>
				<div className="flex flex-col lg:w-2/3 gap-2 mt-4">
					<p className="text-white text-lg">Already have an account?</p>
					<Link to="/login">
						<button className="btn rounded-full btn-primary text-white btn-outline w-full">
							Sign in
						</button>
					</Link>
				</div>
			</div>
		</div>
	);
}; // This is the JSX code that defines the structure and layout of the SignUpPage component. It includes a form with input fields for email, username, full name, and password, as well as a submit button. The form is styled using Tailwind CSS classes, and it also includes conditional rendering to display error messages if the sign-up process fails. Additionally, there is a link to the login page for users who already have an account.

export default SignUpPage;
