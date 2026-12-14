import { useState } from "react";
import { Bookmark, Check, Plus, ThumbsUp } from "lucide-react";
import { Link } from "react-router";
import {
  useGetUserPlaylistsQuery,
  useAddVideoToPlaylistMutation,
} from "../../features/playlists/playlistApi";
import {
  useGetLikedVideosQuery,
  useToggleVideoLikeMutation,
} from "../../features/likes/likeApi";
import { FeedbackState, InlineSpinner } from "./LoadingStates";

const VideoEngagementActions = ({ video, user, isAuthenticated, returnTo }) => {
  const [isPlaylistMenuOpen, setIsPlaylistMenuOpen] = useState(false);
  const [savingPlaylistId, setSavingPlaylistId] = useState(null);
  const [saveMessage, setSaveMessage] = useState("");

  const {
    data: likedVideos,
    isFetching: isLoadingLikes,
    error: likesError,
  } = useGetLikedVideosQuery(undefined, { skip: !isAuthenticated });
  const [
    toggleVideoLike,
    { isLoading: isTogglingLike, error: toggleLikeError },
  ] = useToggleVideoLikeMutation();
  const {
    data: playlists,
    isFetching: isLoadingPlaylists,
    error: playlistsError,
    refetch: refetchPlaylists,
  } = useGetUserPlaylistsQuery(user?._id, {
    skip: !isAuthenticated || !user?._id || !isPlaylistMenuOpen,
  });
  const [
    addVideoToPlaylist,
    {
      isLoading: isAddingToPlaylist,
      error: addToPlaylistError,
      reset: resetAddToPlaylist,
    },
  ] = useAddVideoToPlaylistMutation();

  const isLikedByUser =
    likedVideos?.some(item => item._id === video._id) || false;
  const isLiked = isLikedByUser;

  const handleLike = async () => {
    try {
      await toggleVideoLike(video._id).unwrap();
    } catch {
      // The mutation error is rendered beside the action.
    }
  };

  const handleAddToPlaylist = async playlist => {
    setSavingPlaylistId(playlist._id);
    setSaveMessage("");
    resetAddToPlaylist();

    try {
      await addVideoToPlaylist({
        playlistId: playlist._id,
        videoId: video._id,
      }).unwrap();
      setSaveMessage(`Saved to ${playlist.name}.`);
    } catch {
      // The mutation error is rendered in the playlist menu.
    } finally {
      setSavingPlaylistId(null);
    }
  };

  const isVideoInPlaylist = playlist =>
    playlist.videos?.some(
      item => (typeof item === "string" ? item : item?._id) === video._id
    );

  return (
    <div className="flex flex-wrap items-center gap-3">
      {isAuthenticated ? (
        <button
          type="button"
          onClick={handleLike}
          disabled={isLoadingLikes || Boolean(likesError) || isTogglingLike}
          aria-busy={isLoadingLikes || isTogglingLike}
          aria-pressed={isLiked}
          className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-70 ${
            isLiked
              ? "border-red-500/40 bg-red-500/10 text-red-200"
              : "border-slate-700 text-slate-200 hover:bg-slate-800"
          }`}
        >
          {isLoadingLikes || isTogglingLike ? (
            <InlineSpinner />
          ) : (
            <ThumbsUp className="h-4 w-4" aria-hidden="true" />
          )}
          {isLoadingLikes
            ? "Loading..."
            : isTogglingLike
              ? "Updating..."
              : isLiked
                ? "Liked"
                : "Like"}
        </button>
      ) : (
        <Link
          to="/login"
          state={{ from: returnTo }}
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
        >
          <ThumbsUp className="h-4 w-4" aria-hidden="true" />
          Like
        </Link>
      )}

      {isAuthenticated ? (
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setSaveMessage("");
              setIsPlaylistMenuOpen(open => !open);
            }}
            aria-expanded={isPlaylistMenuOpen}
            aria-controls="video-playlist-menu"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
          >
            <Bookmark className="h-4 w-4" aria-hidden="true" />
            Save
          </button>

          {isPlaylistMenuOpen && (
            <div
              id="video-playlist-menu"
              className="absolute top-full left-0 z-20 mt-2 w-72 max-w-[calc(100vw-2rem)] space-y-3 rounded-2xl border border-slate-700 bg-slate-900 p-3 shadow-xl"
              aria-label="Save video to playlist"
            >
              <h3 className="px-1 text-sm font-semibold text-white">
                Save to playlist
              </h3>
              {isLoadingPlaylists ? (
                <p
                  className="flex items-center gap-2 px-2 py-3 text-sm text-slate-300"
                  role="status"
                >
                  <InlineSpinner />
                  Loading playlists...
                </p>
              ) : playlistsError ? (
                <FeedbackState
                  type="error"
                  title="Playlists could not be loaded"
                  description="Try again to choose a playlist."
                  onRetry={refetchPlaylists}
                  retrying={isLoadingPlaylists}
                />
              ) : !playlists?.length ? (
                <p className="px-2 py-3 text-sm text-slate-400" role="status">
                  You don&apos;t have any playlists yet.
                </p>
              ) : (
                <div className="max-h-60 space-y-1 overflow-y-auto">
                  {playlists.map(playlist => {
                    const alreadySaved = isVideoInPlaylist(playlist);
                    const isSaving =
                      isAddingToPlaylist && savingPlaylistId === playlist._id;

                    return (
                      <button
                        key={playlist._id}
                        type="button"
                        onClick={() => handleAddToPlaylist(playlist)}
                        disabled={alreadySaved || isAddingToPlaylist}
                        className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm text-slate-200 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <span className="truncate">{playlist.name}</span>
                        {isSaving ? (
                          <InlineSpinner />
                        ) : alreadySaved ? (
                          <Check
                            className="h-4 w-4 shrink-0 text-emerald-300"
                            aria-label="Already saved"
                          />
                        ) : (
                          <Plus
                            className="h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
              {addToPlaylistError && (
                <p className="px-2 text-xs text-red-300" role="alert">
                  {addToPlaylistError.data?.message ||
                    "The video could not be saved. Try again."}
                </p>
              )}
              {saveMessage && (
                <p className="px-2 text-xs text-emerald-300" role="status">
                  {saveMessage}
                </p>
              )}
            </div>
          )}
        </div>
      ) : (
        <Link
          to="/login"
          state={{ from: returnTo }}
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
        >
          <Bookmark className="h-4 w-4" aria-hidden="true" />
          Save
        </Link>
      )}

      {toggleLikeError && (
        <p className="w-full text-sm text-red-300" role="alert">
          {toggleLikeError.data?.message ||
            "Your like could not be updated. Try again."}
        </p>
      )}
      {likesError && (
        <p className="w-full text-sm text-red-300" role="alert">
          Like status could not be loaded. Refresh the page and try again.
        </p>
      )}
    </div>
  );
};

export default VideoEngagementActions;
