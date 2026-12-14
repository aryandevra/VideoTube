import { api } from "../../lib/baseApi";

export const videoApi = api.injectEndpoints({
  endpoints: builder => ({
    getVideos: builder.query({
      query: params => ({
        url: "/video",
        params,
      }),
      transformResponse: response => response.data,
      providesTags: result =>
        result?.docs
          ? [
              ...result.docs.map(video => ({ type: "Video", id: video._id })),
              { type: "Video", id: "LIST" },
            ]
          : [{ type: "Video", id: "LIST" }],
    }),
    getVideoById: builder.query({
      query: videoId => `/video/v/${videoId}`,
      transformResponse: response => response.data,
      providesTags: (_result, _error, id) => [{ type: "Video", id }],
    }),
    publishVideo: builder.mutation({
      query: formData => ({
        url: "/video/publish",
        method: "POST",
        body: formData,
      }),
      transformResponse: response => response.data,
      invalidatesTags: [
        { type: "Video", id: "LIST" },
        { type: "Dashboard", id: "VIDEOS" },
        { type: "Dashboard", id: "STATS" },
      ],
    }),
    updateVideo: builder.mutation({
      query: ({ videoId, formData, ...body }) => ({
        url: `/video/v/${videoId}`,
        method: "PATCH",
        body: formData || body,
      }),
      transformResponse: response => response.data,
      invalidatesTags: (_result, _error, { videoId }) => [
        { type: "Video", id: videoId },
        { type: "Video", id: "LIST" },
        { type: "Dashboard", id: "VIDEOS" },
      ],
    }),
    deleteVideo: builder.mutation({
      query: videoId => ({
        url: `/video/v/${videoId}`,
        method: "DELETE",
      }),
      transformResponse: response => response.data,
      invalidatesTags: (_result, _error, videoId) => [
        { type: "Video", id: videoId },
        { type: "Video", id: "LIST" },
        { type: "Dashboard", id: "VIDEOS" },
        { type: "Dashboard", id: "STATS" },
      ],
    }),
  }),
});

export const {
  useGetVideosQuery,
  useGetVideoByIdQuery,
  usePublishVideoMutation,
  useUpdateVideoMutation,
  useDeleteVideoMutation,
} = videoApi;
