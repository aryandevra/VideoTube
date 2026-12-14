import { useState } from "react";
import { ArrowLeft, Trash2 } from "lucide-react";
import { Link, useParams } from "react-router";
import { useSelector } from "react-redux";
import VideoCard from "../../components/common/VideoCard";
import {
  FeedbackState,
  InlineSpinner,
  VideoGridSkeleton,
} from "../../components/common/LoadingStates";
import { selectCurrentUser } from "../../features/auth/authSelectors";
import {
  useGetPlaylistByIdQuery,
  useRemoveVideoFromPlaylistMutation,
} from "../../features/playlists/playlistApi";

const PlaylistPage = () => {
  const { playlistId } = useParams();
  const user = useSelector(selectCurrentUser);
  const {
    currentData: playlist,
    isFetching,
    error,
    refetch,
  } = useGetPlaylistByIdQuery(playlistId);
  const [removeVideo, { isLoading: isRemoving }] =
    useRemoveVideoFromPlaylistMutation();
  const [removingVideoId, setRemovingVideoId] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const isLoading = isFetching && !playlist;
  const isOwner =
    playlist?.owner?._id === user?._id ||
    playlist?.owner?.toString() === user?._id;

  const handleRemoveVideo = async video => {
    setRemovingVideoId(video._id);
    setFeedback(null);
    try {
      await removeVideo({ playlistId, videoId: video._id }).unwrap();
      setFeedback({ type: "success", message: "Video removed from playlist." });
    } catch (removeError) {
      setFeedback({
        type: "error",
        message:
          removeError?.data?.message ||
          "Video could not be removed. Try again.",
      });
    } finally {
      setRemovingVideoId(null);
    }
  };

  if (isLoading) {
    return <VideoGridSkeleton />;
  }

  if (error) {
    return (
      <FeedbackState
        type="error"
        title="Playlist could not be loaded"
        description={error.data?.message || "Try again in a moment."}
        onRetry={refetch}
        retrying={isFetching}
      />
    );
  }

  const videos = playlist?.videos || [];

  return (
    <div className="space-y-6">
      <Link
        to="/playlists"
        className="inline-flex items-center gap-2 text-sm text-slate-300 transition hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All playlists
      </Link>

      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h1 className="text-2xl font-bold text-white">{playlist.name}</h1>
        <p className="mt-2 text-slate-400">{playlist.description}</p>
        <p className="mt-4 text-xs tracking-[0.2em] text-slate-500 uppercase">
          {videos.length} {videos.length === 1 ? "video" : "videos"}
        </p>
      </section>

      {feedback && (
        <p
          className={
            feedback.type === "error"
              ? "text-sm text-red-300"
              : "text-sm text-emerald-300"
          }
          role={feedback.type === "error" ? "alert" : "status"}
        >
          {feedback.message}
        </p>
      )}

      {videos.length === 0 ? (
        <FeedbackState
          title="This playlist is empty"
          description="Save videos to this playlist from their watch pages."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {videos.map(video => (
            <div key={video._id} className="space-y-2">
              <VideoCard video={video} />
              {isOwner && (
                <button
                  type="button"
                  onClick={() => handleRemoveVideo(video)}
                  disabled={isRemoving}
                  aria-busy={isRemoving && removingVideoId === video._id}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-red-300 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isRemoving && removingVideoId === video._id ? (
                    <InlineSpinner />
                  ) : (
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  )}
                  {isRemoving && removingVideoId === video._id
                    ? "Removing..."
                    : "Remove"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PlaylistPage;
