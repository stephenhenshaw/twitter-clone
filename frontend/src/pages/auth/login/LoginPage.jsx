// This is a login page component for a Twitter clone application. It includes a form for users to enter their username and password, and it handles form submission and input changes. The page also provides a link to the signup page for users who don't have an account.
import { useState } from "react"; // This import statement is used to import the useState hook from the React library. The useState hook allows you to add state to functional components in React. In this case, it is used to manage the form data for the login form, including the username and password fields.
import { Link } from "react-router-dom"; // This import statement is used to import the Link component from the react-router-dom library. The Link component is used to create links in a React application that uses React Router for navigation. In this case, it is used to create a link to the signup page for users who don't have an account.

import XSvg from "../../../components/svgs/X"; // This import statement is used to import the XSvg component from the specified file path. The XSvg component is likely a custom SVG component that is used in the login page for decorative purposes.

import { MdOutlineMail } from "react-icons/md"; // This import statement is used to import the MdOutlineMail icon from the react-icons library. The MdOutlineMail icon is likely used in the login form to visually represent the username or email input field.
import { MdPassword } from "react-icons/md"; // This import statement is used to import the MdPassword icon from the react-icons library. The MdPassword icon is likely used in the login form to visually represent the password input field.

import { useMutation, useQueryClient } from "@tanstack/react-query"; // This import statement is used to import the useMutation hook from the @tanstack/react-query library. The useMutation hook is typically used to handle asynchronous operations, such as sending data to a backend API. In this case, it is likely intended to be used for handling the login process when the user submits the form.

const LoginPage = () => {
	const [formData, setFormData] = useState({
		username: "",
		password: "",
	}); // This code defines a functional component called LoginPage. Inside the component, the useState hook is used to create a state variable called formData, which is an object that contains two properties: username and password. Both properties are initialized to empty strings. The setFormData function is used to update the formData state when the user types into the input fields in the login form.

	const queryClient = useQueryClient(); // This code is used to get the queryClient instance from the React Query library. The queryClient is an object that provides methods for managing and interacting with the cache of queries in a React Query application. In this case, it is likely intended to be used for invalidating or refetching queries related to the authenticated user after a successful login, so that the app can update its state to reflect the new authentication status.

	const {
		mutate: loginMutation,
		isPending,
		isError,
		error,
	} = useMutation({
		mutationFn: async ({ username, password }) => {
			// Here you would typically send the formData to a backend API to authenticate the user and log them in. For example, you might use the fetch API or a library like axios to make a POST request to your login endpoint, passing the formData as the request body. The mutationFn is an asynchronous function that handles this process, and it can also handle any errors that may occur during the login process.
			try {
				const res = await fetch("/api/auth/login", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({ username, password }),
				}); // This code makes a POST request to the /api/auth/login endpoint, sending the username and password as a JSON payload in the request body. The Content-Type header is set to application/json to indicate that the request body contains JSON data.

				const data = await res.json(); // This code waits for the response from the server and parses it as JSON. The parsed data is stored in the data variable.

				if (!res.ok) {
					throw new Error(data.error || "Login failed");
				} // This code checks if the response from the server is not OK (i.e., the status code is not in the 200-299 range). If the response is not OK, it throws an error with a message that is either provided by the server in the response data or a default message of "Login failed". This allows you to handle errors that may occur during the login process, such as incorrect credentials or server issues.
			} catch (error) {
				throw new Error(error);
			}
		},
		onSuccess: () => {
			// refetch the authUser query to get the authenticated user data and update the app state accordingly. This is important because after a successful login, you want to ensure that the app reflects the new authentication status and displays the appropriate content for the logged-in user.
			queryClient.invalidateQueries({ queryKey: ["authUser"] }); // This code uses the queryClient to invalidate the query with the key "authUser". Invalidating a query tells React Query that the data for that query is no longer fresh and should be refetched the next time it is accessed. In this case, after a successful login, we want to invalidate the "authUser" query so that the app will refetch the authenticated user data and update the UI to reflect the new authentication status.
		},
	});

	const handleSubmit = (e) => {
		e.preventDefault();
		loginMutation(formData);
	}; // This code defines a function called handleSubmit that is called when the user submits the login form. The function takes an event object (e) as an argument. The e.preventDefault() method is called to prevent the default form submission behavior, which would typically cause the page to reload. Instead, the mutate function from the useMutation hook is called with the formData as an argument, which triggers the login process defined in the mutationFn.

	const handleInputChange = (e) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
	}; // This code defines a function called handleInputChange that is called whenever the user types into one of the input fields in the login form. The function takes an event object (e) as an argument. The setFormData function is called to update the formData state with the new value from the input field. The ...formData syntax is used to create a new object that contains all the existing properties of formData, and then the [e.target.name]: e.target.value syntax is used to update the specific property (either username or password) that corresponds to the name attribute of the input field that triggered the event.

	return (
		<div className="max-w-7xl mx-auto flex h-screen">
			<div className="flex-1 hidden lg:flex items-center  justify-center">
				<XSvg className="lg:w-2/3 fill-white" />
			</div>
			<div className="flex-1 flex flex-col justify-center items-center">
				<form className="flex gap-4 flex-col" onSubmit={handleSubmit}>
					<XSvg className="w-24 lg:hidden fill-white" />
					<h1 className="text-4xl font-extrabold text-white">{"Let's"} go.</h1>
					<label className="input input-bordered rounded flex items-center gap-2">
						<MdOutlineMail />
						<input
							type="text"
							className="grow"
							placeholder="username"
							name="username"
							onChange={handleInputChange}
							value={formData.username}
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
						{isPending ? "Loading..." : "Login"}
					</button>
					{isError && (
						<p className="text-red-500">
							{error.message ||
								"An error occurred during login. Please try again."}
						</p>
					)}
				</form>
				<div className="flex flex-col gap-2 mt-4">
					<p className="text-white text-lg">{"Don't"} have an account?</p>
					<Link to="/signup">
						<button className="btn rounded-full btn-primary text-white btn-outline w-full">
							Sign up
						</button>
					</Link>
				</div>
			</div>
		</div>
	); // This code defines the JSX structure of the login page. It includes a form with input fields for the username and password, as well as a login button. If there is an error (indicated by the isError variable), an error message is displayed. Below the form, there is a section that prompts users who don't have an account to sign up, with a link to the signup page.
};
export default LoginPage;
