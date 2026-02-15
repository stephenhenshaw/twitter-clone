import { Link } from "react-router-dom"; // you can use Link from react-router-dom to navigate to the login page when the user clicks on the "Sign in" button
import { useState } from "react"; // you can use useState to manage form data and error state

import XSvg from "../../../components/svgs/X"; // you can also import the XSvg component if you have it in a separate file

// you can use react-icons for the icons in the input fields
import { MdOutlineMail } from "react-icons/md";
import { FaUser } from "react-icons/fa";
import { MdPassword } from "react-icons/md";
import { MdDriveFileRenameOutline } from "react-icons/md";

// you can use Tailwind CSS for styling the form and layout
const SignUpPage = () => {
	// you can use a single state object to hold all form data
	const [formData, setFormData] = useState({
		email: "",
		username: "",
		fullName: "",
		password: "",
	}); // you can also use separate state variables for each field if you prefer

	const handleSubmit = (e) => {
		e.preventDefault();
		console.log(formData);
	}; // you can replace this with your actual form submission logic, such as making an API call to your backend to create a new user account

	const handleInputChange = (e) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
	}; // this function will update the corresponding field in the formData state when the user types in the input fields

	const isError = false; // you can use this state variable to track if there was an error during form submission, such as a failed API call or validation error, and display an error message accordingly

	return (
		// the layout is divided into two columns, with the left column showing the XSvg component and the right column containing the sign-up form
		<div className="max-w-screen-xl mx-auto flex h-screen px-10">
			<div className="flex-1 hidden lg:flex items-center  justify-center">
				<XSvg className=" lg:w-2/3 fill-white" />
			</div>

			<div className="flex-1 flex flex-col justify-center items-center">
				<form
					className="lg:w-2/3  mx-auto md:mx-20 flex gap-4 flex-col"
					onSubmit={handleSubmit}
				>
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
					<div className="flex gap-4 flex-wrap">
						<label className="input input-bordered rounded flex items-center gap-2 flex-1">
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
						<label className="input input-bordered rounded flex items-center gap-2 flex-1">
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
					</div>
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
						Sign up
					</button>
					{isError && <p className="text-red-500">Something went wrong</p>}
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
};
export default SignUpPage;
