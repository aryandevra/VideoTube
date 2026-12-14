import { api } from "../../lib/baseApi";

export const tweetApi = api.injectEndpoints({
  endpoints: builder => ({
    getUserTweets: builder.query({
      query: userId => `/tweet/u/${userId}`,
      transformResponse: response => response.data,
      providesTags: result =>
        result
          ? [
              ...result.map(tweet => ({ type: "Tweet", id: tweet._id })),
              { type: "Tweet", id: "LIST" },
            ]
          : [{ type: "Tweet", id: "LIST" }],
    }),
    createTweet: builder.mutation({
      query: body => ({
        url: "/tweet",
        method: "POST",
        body,
      }),
      transformResponse: response => response.data,
      invalidatesTags: [{ type: "Tweet", id: "LIST" }],
    }),
    updateTweet: builder.mutation({
      query: ({ tweetId, content }) => ({
        url: `/tweet/t/${tweetId}`,
        method: "PATCH",
        body: { content },
      }),
      transformResponse: response => response.data,
      invalidatesTags: (_result, _error, { tweetId }) => [
        { type: "Tweet", id: tweetId },
        { type: "Tweet", id: "LIST" },
      ],
    }),
    deleteTweet: builder.mutation({
      query: tweetId => ({
        url: `/tweet/t/${tweetId}`,
        method: "DELETE",
      }),
      transformResponse: response => response.data,
      invalidatesTags: (_result, _error, tweetId) => [
        { type: "Tweet", id: tweetId },
        { type: "Tweet", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetUserTweetsQuery,
  useCreateTweetMutation,
  useUpdateTweetMutation,
  useDeleteTweetMutation,
} = tweetApi;
