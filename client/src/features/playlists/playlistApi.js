import { api } from "../../lib/baseApi";

export const playlistApi = api.injectEndpoints({
  endpoints: builder => ({
    getUserPlaylists: builder.query({
      query: userId => `/playlist/user/${userId}`,
      transformResponse: response => response.data,
      providesTags: result =>
        result
          ? [
              ...result.map(playlist => ({
                type: "Playlist",
                id: playlist._id,
              })),
              { type: "Playlist", id: "LIST" },
            ]
          : [{ type: "Playlist", id: "LIST" }],
    }),
    getPlaylistById: builder.query({
      query: playlistId => `/playlist/p/${playlistId}`,
      transformResponse: response => response.data,
      providesTags: (_result, _error, playlistId) => [
        { type: "Playlist", id: playlistId },
      ],
    }),
    createPlaylist: builder.mutation({
      query: body => ({
        url: "/playlist",
        method: "POST",
        body,
      }),
      transformResponse: response => response.data,
      invalidatesTags: [{ type: "Playlist", id: "LIST" }],
    }),
    updatePlaylist: builder.mutation({
      query: ({ playlistId, ...body }) => ({
        url: `/playlist/p/${playlistId}`,
        method: "PATCH",
        body,
      }),
      transformResponse: response => response.data,
      invalidatesTags: (_result, _error, { playlistId }) => [
        { type: "Playlist", id: playlistId },
        { type: "Playlist", id: "LIST" },
      ],
    }),
    deletePlaylist: builder.mutation({
      query: playlistId => ({
        url: `/playlist/p/${playlistId}`,
        method: "DELETE",
      }),
      transformResponse: response => response.data,
      invalidatesTags: (_result, _error, playlistId) => [
        { type: "Playlist", id: playlistId },
        { type: "Playlist", id: "LIST" },
      ],
    }),
    addVideoToPlaylist: builder.mutation({
      query: ({ playlistId, videoId }) => ({
        url: `/playlist/add/${videoId}/${playlistId}`,
        method: "PATCH",
      }),
      transformResponse: response => response.data,
      invalidatesTags: (_result, _error, { playlistId }) => [
        { type: "Playlist", id: playlistId },
      ],
    }),
    removeVideoFromPlaylist: builder.mutation({
      query: ({ playlistId, videoId }) => ({
        url: `/playlist/remove/${videoId}/${playlistId}`,
        method: "PATCH",
      }),
      transformResponse: response => response.data,
      invalidatesTags: (_result, _error, { playlistId }) => [
        { type: "Playlist", id: playlistId },
      ],
    }),
  }),
});

export const {
  useGetUserPlaylistsQuery,
  useGetPlaylistByIdQuery,
  useCreatePlaylistMutation,
  useUpdatePlaylistMutation,
  useDeletePlaylistMutation,
  useAddVideoToPlaylistMutation,
  useRemoveVideoFromPlaylistMutation,
} = playlistApi;
