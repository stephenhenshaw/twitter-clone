import Post from "./Post";
import PostSkeleton from "../skeletons/PostSkeleton";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";

// The Posts component is responsible for fetching and displaying a list of posts based on the provided feedType. It uses the useQuery hook from react-query to manage data fetching and caching. The component also handles loading states and displays appropriate messages when there are no posts to show.
const Posts = ({ feedType, username, userId }) => {
	const getPostEndpoint = () => {
		switch (feedType) {
			case "forYou":
				return "/api/posts/all";
			case "following":
				return "/api/posts/following";
			case "posts":
				return `/api/posts/user/${username}`;
			case "likes":
				return `/api/posts/likes/${userId}`;
			default:
				return "/api/posts/all";
		}
	}; // This function determines the API endpoint based on the feedType. It can be expanded in the future to include more feed types if needed.

	const POST_ENDPOINT = getPostEndpoint(); // The POST_ENDPOINT variable holds the URL for fetching posts based on the current feedType. This allows the component to dynamically fetch the appropriate set of posts when the feedType changes.

	// The useQuery hook is used to fetch posts from the API. It manages the loading state and provides a refetch function to manually trigger a new fetch when the feedType changes. The queryKey is set to ["posts"] to uniquely identify this query in the cache. The queryFn is an asynchronous function that fetches data from the specified endpoint and handles errors appropriately.
	const {
		data: posts,
		isLoading,
		refetch,
		isRefetching,
	} = useQuery({
		queryKey: ["posts"],
		queryFn: async () => {
			try {
				const res = await fetch(POST_ENDPOINT);
				const data = await res.json();
				if (!res.ok) {
					throw new Error(data.error || "Failed to fetch posts");
				}

				return data;
			} catch (error) {
				throw new Error("Failed to fetch posts", error);
			}
		},
	});

	// The useEffect hook is used to refetch posts whenever the feedType changes. This ensures that the displayed posts are always relevant to the selected feed type. The refetch function is included in the dependency array to ensure that it is called whenever it changes.
	useEffect(() => {
		refetch();
	}, [feedType, refetch, username]);

	return (
		<>
			{(isLoading || isRefetching) && (
				<div className="flex flex-col justify-center">
					<PostSkeleton />
					<PostSkeleton />
					<PostSkeleton />
				</div>
			)}
			{!isLoading && !isRefetching && posts?.length === 0 && (
				<p className="text-center my-4">No posts in this tab. Switch 👻</p>
			)}
			{!isLoading && !isRefetching && posts && (
				<div>
					{posts.map((post) => (
						<Post key={post._id} post={post} />
					))}
				</div>
			)}
		</>
	);
};
export default Posts;
