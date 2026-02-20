import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

// Create hook
const useFollow = () => {
	const queryClient = useQueryClient(); // Access the query client
	// Define the mutation
	const { mutate: follow, isPending } = useMutation({
		// The mutation function that performs the follow action
		mutationFn: async (userId) => {
			try {
				// Make a POST request to the follow endpoint with the user ID
				const res = await fetch(`/api/users/follow/${userId}`, {
					method: "POST",
				});
				// Parse the response as JSON
				const data = await res.json();
				// Check if the response is not OK and throw an error if so
				if (!res.ok) {
					throw new Error(data.error || "Something went wrong!");
				}
				return data;
			} catch (error) {
				throw new Error(error.message || "Something went wrong!");
			}
		},
		// On success, invalidate relevant queries to refresh data and show a success toast
		onSuccess: () => {
			// Invalidate the "suggestedUsers" and "authUser" queries to refresh the data
			Promise.all([
				queryClient.invalidateQueries({ queryKey: ["suggestedUsers"] }),
				queryClient.invalidateQueries({ queryKey: ["authUser"] }),
			]); //Represents the completion of an asynchronous operation
			toast.success("Followed successfully!");
		},
		// On error, show an error toast with the error message
		onError: (error) => {
			toast.error(error.message);
		},
	});

	return { follow, isPending };
};
export default useFollow;
