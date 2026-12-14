import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import {
  clearCredentials,
  setCredentials,
  setUnauthenticated,
} from "../features/auth/authSlice";

const baseUrl = import.meta.env.VITE_API_URL.endsWith("/api/v1")
  ? import.meta.env.VITE_API_URL
  : `${import.meta.env.VITE_API_URL}/api/v1`;
console.log("baseUrl", baseUrl);

const rawBaseQuery = fetchBaseQuery({
  baseUrl,
  credentials: "include",
  prepareHeaders: headers => {
    const token = localStorage.getItem("accessToken");

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    return headers;
  },
});

let refreshRequest;

const baseQueryWithReauth = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);
  const requestUrl = typeof args === "string" ? args : args.url;

  if (
    result.error?.status !== 401 ||
    requestUrl.endsWith("/auth/refresh") ||
    requestUrl.endsWith("/auth/login") ||
    requestUrl.endsWith("/auth/register")
  ) {
    return result;
  }

  if (!refreshRequest) {
    refreshRequest = rawBaseQuery(
      { url: "/auth/refresh", method: "POST" },
      api,
      extraOptions
    );
  }

  const currentRefreshRequest = refreshRequest;
  const refreshResult = await currentRefreshRequest;
  if (refreshRequest === currentRefreshRequest) {
    refreshRequest = undefined;
  }

  const accessToken = refreshResult.data?.data?.accessToken;
  if (accessToken) {
    api.dispatch(setCredentials({ accessToken }));
    const retryResult = await rawBaseQuery(args, api, extraOptions);
    if (retryResult.error?.status === 401) {
      api.dispatch(setUnauthenticated());
    }
    return retryResult;
  }

  if (refreshResult.error?.status === 401) {
    api.dispatch(setUnauthenticated());
  } else if (refreshResult.error) {
    return refreshResult;
  } else {
    api.dispatch(clearCredentials());
  }

  return result;
};

export const api = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "Video",
    "User",
    "Comment",
    "Playlist",
    "Subscription",
    "Tweet",
    "Dashboard",
    "Like",
  ],
  endpoints: () => ({}),
});
