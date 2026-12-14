import { api } from "../../lib/baseApi";

export const commentApi = api.injectEndpoints({
  endpoints: builder => ({
    getVideoComments: builder.query({
      query: ({ videoId, page = 1, limit = 10 }) => ({
        url: `/comment/${videoId}`,
        params: { page, limit },
      }),
      transformResponse: response => response.data,
      providesTags: (_result, _error, { videoId }) => [
        { type: "Comment", id: videoId },
      ],
    }),
    addComment: builder.mutation({
      query: ({ videoId, content }) => ({
        url: `/comment/${videoId}`,
        method: "POST",
        body: { content },
      }),
      transformResponse: response => response.data,
      invalidatesTags: (_result, _error, { videoId }) => [
        { type: "Comment", id: videoId },
      ],
    }),
    updateComment: builder.mutation({
      query: ({ commentId, content }) => ({
        url: `/comment/c/${commentId}`,
        method: "PATCH",
        body: { content },
      }),
      transformResponse: response => response.data,
      invalidatesTags: ["Comment"],
    }),
    deleteComment: builder.mutation({
      query: ({ commentId }) => ({
        url: `/comment/c/${commentId}`,
        method: "DELETE",
      }),
      transformResponse: response => response.data,
      invalidatesTags: ["Comment"],
    }),
  }),
});

export const {
  useGetVideoCommentsQuery,
  useAddCommentMutation,
  useUpdateCommentMutation,
  useDeleteCommentMutation,
} = commentApi;
