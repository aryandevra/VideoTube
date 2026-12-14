import { Route, Routes } from "react-router";
import AuthInitializer from "../components/common/AuthInitializer";
import GuestRoute from "../components/common/GuestRoute";
import ProtectedRoute from "../components/common/ProtectedRoute";
import Layout from "../components/layout/Layout";
import ChannelPage from "../pages/Channel/ChannelPage";
import HistoryPage from "../pages/History/HistoryPage";
import HomePage from "../pages/Home/HomePage";
import LibraryPage from "../pages/Library/LibraryPage";
import LikedVideosPage from "../pages/LikedVideos/LikedVideosPage";
import LoginPage from "../pages/Auth/LoginPage";
import NotFoundPage from "../pages/NotFound/NotFoundPage";
import PlaylistPage from "../pages/Playlists/PlaylistPage";
import PlaylistsPage from "../pages/Playlists/PlaylistsPage";
import RegisterPage from "../pages/Auth/RegisterPage";
import SearchPage from "../pages/Search/SearchPage";
import SettingsPage from "../pages/Settings/SettingsPage";
import StudioPage from "../pages/Studio/StudioPage";
import WatchPage from "../pages/Watch/WatchPage";

const AppRouter = () => {
  return (
    <Routes>
      <Route element={<AuthInitializer />}>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/watch/:videoId" element={<WatchPage />} />
          <Route path="/channel/:channelId" element={<ChannelPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/library" element={<LibraryPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/liked-videos" element={<LikedVideosPage />} />
            <Route path="/playlists" element={<PlaylistsPage />} />
            <Route path="/playlists/:playlistId" element={<PlaylistPage />} />
            <Route path="/studio" element={<StudioPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
};

export default AppRouter;
