import { api } from "../../lib/baseApi";

export const dashboardApi = api.injectEndpoints({
  endpoints: builder => ({
    getChannelStats: builder.query({
      query: () => "/dashboard/stats",
      transformResponse: response => response.data,
      providesTags: [{ type: "Dashboard", id: "STATS" }],
    }),
    getChannelVideos: builder.query({
      query: () => "/dashboard/videos",
      transformResponse: response => response.data,
      providesTags: [{ type: "Dashboard", id: "VIDEOS" }],
    }),
  }),
});

export const { useGetChannelStatsQuery, useGetChannelVideosQuery } =
  dashboardApi;
