export const selectCurrentUser = state => state.auth.user;
export const selectAccessToken = state => state.auth.accessToken;
export const selectIsAuthenticated = state => state.auth.isAuthenticated;
export const selectAuthInitializationStatus = state =>
  state.auth.initializationStatus;
