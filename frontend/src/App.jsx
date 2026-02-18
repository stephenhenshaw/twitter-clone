import { Navigate, Route, Routes } from "react-router-dom";
import HomePage from "./pages/home/HomePage";
import LoginPage from "./pages/auth/login/LoginPage";
import SignUpPage from "./pages/auth/signup/SignUpPage";
import NotificationPage from "./pages/notification/NotificationPage";
import ProfilePage from "./pages/profile/ProfilePage";

import Sidebar from "./components/common/Sidebar";
import RightPanel from "./components/common/RightPanel";

import { Toaster } from "react-hot-toast";
import { useQuery } from "@tanstack/react-query";
import LoadingSpinner from "./components/common/LoadingSpinner";

function App() {
	// We want to fetch the authenticated user when the app loads, so we can determine if the user is logged in or not. This will allow us to conditionally render routes based on authentication status. We use React Query to fetch the authenticated user, and we set retry to false because if it fails, it likely means the user is not authenticated, and we can handle that gracefully in the UI.
	const { data: authUser, isLoading } = useQuery({
		// We use a query key of "authUser" to identify this query in the React Query cache. This allows us to easily access the authenticated user data from other parts of the app if needed.
		queryKey: ["authUser"],
		// The query function is an async function that fetches the authenticated user from the backend. We make a GET request to the "/api/auth/me" endpoint, which should return the authenticated user's data if they are logged in, or an error if they are not. We also handle any errors that may occur during the fetch and throw them so that React Query can handle them appropriately.
		queryFn: async () => {
			try {
				const res = await fetch("/api/auth/me");
				const data = await res.json();
				if (data.error) return null; // If there's an error in the response, we return null to indicate that there is no authenticated user. This allows us to handle the case where the user is not authenticated without throwing an error.
				if (!res.ok) {
					throw new Error(data.error || "Failed to fetch authenticated user");
				}
				console.log("Authenticated user is here:", data);
				return data;
			} catch (error) {
				throw new Error(error);
			}
		}, // We don't want to retry fetching the authenticated user on failure, because if it fails, it likely means the user is not authenticated, and we can handle that gracefully in the UI.
		retry: false, // Don't retry on failure, we can handle it gracefully
	}); // This will be null if not authenticated, or the user object if authenticated

	// If we're still loading the authenticated user, we can show a loading spinner or some kind of loading state. This is important because we don't want to render the app before we know if the user is authenticated or not, as that could lead to a flash of unauthenticated content or other issues.
	if (isLoading) {
		return (
			<div className="h-screen flex justify-center items-center">
				<LoadingSpinner size="lg" />
			</div>
		);
	} // If we have an authUser, it means the user is authenticated. If it's null, the user is not authenticated.

	return (
		<div className="flex max-w-6xl mx-auto">
			{/* SIDEBAR - common component, bc it's not wrapped with Routes */}
			{authUser && <Sidebar />}
			<Routes>
				<Route
					path="/"
					element={authUser ? <HomePage /> : <Navigate to="/login" />}
				/>
				<Route
					path="/login"
					element={!authUser ? <LoginPage /> : <Navigate to="/" />}
				/>
				<Route
					path="/signup"
					element={!authUser ? <SignUpPage /> : <Navigate to="/" />}
				/>
				<Route
					path="/notifications"
					element={authUser ? <NotificationPage /> : <Navigate to="/login" />}
				/>
				<Route
					path="/profile/:username"
					element={authUser ? <ProfilePage /> : <Navigate to="/login" />}
				/>
			</Routes>
			{authUser && <RightPanel />}
			<Toaster />
		</div>
	);
}

export default App;
