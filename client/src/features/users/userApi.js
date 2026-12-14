import { api } from "../../lib/baseApi";
import { clearCredentials, setCredentials } from "../auth/authSlice";

export const userApi = api.injectEndpoints({
  endpoints: builder => ({
    getMe: builder.query({
      query: () => "/users/get-me",
      transformResponse: response => response.data,
      providesTags: ["User"],
    }),
    checkUsername: builder.query({
      query: username => `/users/check-username/${username}`,
      transformResponse: response => response.data,
    }),
    getUserChannel: builder.query({
      query: username => `/users/c/${username}`,
      transformResponse: response => response.data,
      providesTags: (_result, _error, username) => [
        { type: "User", id: username },
      ],
    }),
    getWatchHistory: builder.query({
      query: () => "/users/history",
      transformResponse: response => response.data,
      providesTags: ["User", { type: "User", id: "WATCH_HISTORY" }],
    }),
    updateAccountDetails: builder.mutation({
      query: body => ({
        url: "/users/update-account-details",
        method: "PATCH",
        body,
      }),
      transformResponse: response => response.data,
      invalidatesTags: ["User"],
      async onQueryStarted(_args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            setCredentials({
              user: data,
              accessToken: localStorage.getItem("accessToken"),
            })
          );
        } catch {
          // no-op
        }
      },
    }),
    changeAvatar: builder.mutation({
      query: formData => ({
        url: "/users/change-avatar",
        method: "PATCH",
        body: formData,
      }),
      transformResponse: response => response.data,
      invalidatesTags: ["User"],
      async onQueryStarted(_args, { dispatch, getState, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            setCredentials({
              user: data,
              accessToken: getState().auth.accessToken,
            })
          );
        } catch {
          // The calling component handles mutation errors.
        }
      },
    }),
    changeCoverImage: builder.mutation({
      query: formData => ({
        url: "/users/change-coverimage",
        method: "PATCH",
        body: formData,
      }),
      transformResponse: response => response.data,
      invalidatesTags: ["User"],
      async onQueryStarted(_args, { dispatch, getState, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            setCredentials({
              user: data,
              accessToken: getState().auth.accessToken,
            })
          );
        } catch {
          // The calling component handles mutation errors.
        }
      },
    }),
    loginUser: builder.mutation({
      query: credentials => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
      transformResponse: response => response.data,
      async onQueryStarted(_args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            setCredentials({ user: data.user, accessToken: data.accessToken })
          );
        } catch {
          // no-op
        }
      },
    }),
    registerUser: builder.mutation({
      query: formData => ({
        url: "/auth/register",
        method: "POST",
        body: formData,
      }),
      transformResponse: response => response.data,
      async onQueryStarted(_args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            setCredentials({ user: data.user, accessToken: data.accessToken })
          );
        } catch {
          // no-op
        }
      },
    }),
    logoutUser: builder.mutation({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
      transformResponse: response => response.data,
      async onQueryStarted(_args, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(clearCredentials());
        } catch {
          // no-op
        }
      },
    }),
    changePassword: builder.mutation({
      query: body => ({
        url: "/auth/change-password",
        method: "PATCH",
        body,
      }),
      transformResponse: response => response.data,
    }),
    deleteAccount: builder.mutation({
      query: () => ({
        url: "/users/delete-account",
        method: "DELETE",
      }),
      transformResponse: response => response.data,
      async onQueryStarted(_args, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(clearCredentials());
        } catch {
          // no-op
        }
      },
    }),
  }),
});

export const {
  useGetMeQuery,
  useCheckUsernameQuery,
  useGetUserChannelQuery,
  useGetWatchHistoryQuery,
  useUpdateAccountDetailsMutation,
  useChangeAvatarMutation,
  useChangeCoverImageMutation,
  useLoginUserMutation,
  useRegisterUserMutation,
  useLogoutUserMutation,
  useChangePasswordMutation,
  useDeleteAccountMutation,
} = userApi;
