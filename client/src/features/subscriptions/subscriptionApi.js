import { api } from "../../lib/baseApi";

export const subscriptionApi = api.injectEndpoints({
  endpoints: builder => ({
    getUserChannelSubscribers: builder.query({
      query: channelId => `/subscription/c/${channelId}`,
      transformResponse: response => response.data,
    }),
    getSubscribedChannels: builder.query({
      query: subscriberId => `/subscription/u/${subscriberId}`,
      transformResponse: response => response.data,
    }),
    toggleSubscription: builder.mutation({
      query: channelId => ({
        url: `/subscription/c/${channelId}`,
        method: "POST",
      }),
      transformResponse: response => response.data,
      invalidatesTags: ["Subscription", "User"],
    }),
  }),
});

export const {
  useGetUserChannelSubscribersQuery,
  useGetSubscribedChannelsQuery,
  useToggleSubscriptionMutation,
} = subscriptionApi;
