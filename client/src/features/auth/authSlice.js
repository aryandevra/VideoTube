import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  accessToken: localStorage.getItem("accessToken") || null,
  isAuthenticated: false,
  initializationStatus: "pending",
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthInitializationPending: state => {
      state.initializationStatus = "pending";
    },
    setAuthInitializationFailed: state => {
      state.initializationStatus = "failed";
    },
    setUnauthenticated: state => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      state.initializationStatus = "complete";
      localStorage.removeItem("accessToken");
      localStorage.removeItem("videotube-user");
    },
    setCredentials: (state, { payload }) => {
      const { user, accessToken } = payload;

      state.user = user ?? state.user;
      state.accessToken = accessToken || state.accessToken;
      state.isAuthenticated = Boolean(user || accessToken || state.accessToken);
      state.initializationStatus = "complete";

      if (accessToken) {
        localStorage.setItem("accessToken", accessToken);
      }

      if (user) {
        localStorage.setItem("videotube-user", JSON.stringify(user));
      }
    },
    clearCredentials: state => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      state.initializationStatus = "complete";
      localStorage.removeItem("accessToken");
      localStorage.removeItem("videotube-user");
    },
  },
});

export const {
  clearCredentials,
  setAuthInitializationFailed,
  setAuthInitializationPending,
  setCredentials,
  setUnauthenticated,
} = authSlice.actions;
export default authSlice.reducer;
