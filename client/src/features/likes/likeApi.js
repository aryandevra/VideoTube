import { api } from "../../lib/baseApi";

export const likeApi = api.injectEndpoints({
  endpoints: builder => ({
    getLikedVideos: builder.query({
      query: () => "/like/videos",
      transformResponse: response => response.data,
      providesTags: ["Like"],
    }),
    toggleVideoLike: builder.mutation({
      query: videoId => ({
        url: `/like/toggle/v/${videoId}`,
        method: "POST",
      }),
      transformResponse: response => response.data,
      invalidatesTags: ["Like", "Video"],
    }),
    toggleCommentLike: builder.mutation({
      query: commentId => ({
        url: `/like/toggle/c/${commentId}`,
        method: "POST",
      }),
      transformResponse: response => response.data,
      invalidatesTags: ["Like", "Comment"],
    }),
    toggleTweetLike: builder.mutation({
      query: tweetId => ({
        url: `/like/toggle/t/${tweetId}`,
        method: "POST",
      }),
      transformResponse: response => response.data,
      invalidatesTags: ["Like", "Tweet"],
    }),
  }),
});

export const {
  useGetLikedVideosQuery,
  useToggleVideoLikeMutation,
  useToggleCommentLikeMutation,
  useToggleTweetLikeMutation,
} = likeApi;
