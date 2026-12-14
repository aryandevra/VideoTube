import { useState } from "react";
import { useSelector } from "react-redux";
import { Plus, Trash2 } from "lucide-react";
import { Link } from "react-router";
import {
  useCreatePlaylistMutation,
  useDeletePlaylistMutation,
  useGetUserPlaylistsQuery,
} from "../../features/playlists/playlistApi";
import { selectCurrentUser } from "../../features/auth/authSelectors";
import {
  FeedbackState,
  InlineSpinner,
  VideoGridSkeleton,
} from "../../components/common/LoadingStates";

const PlaylistsPage = () => {
  const user = useSelector(selectCurrentUser);
  const {
    currentData: data,
    isFetching,
    error,
    refetch,
  } = useGetUserPlaylistsQuery(user?._id, { skip: !user?._id });
  const [createPlaylist, { isLoading: isCreating }] =
    useCreatePlaylistMutation();
  const [deletePlaylist, { isLoading: isDeleting, reset: resetDelete }] =
    useDeletePlaylistMutation();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [createFeedback, setCreateFeedback] = useState(null);
  const [deleteCandidateId, setDeleteCandidateId] = useState(null);
  const [deleteFeedback, setDeleteFeedback] = useState(null);
  const playlists = data || [];
  const isLoading = isFetching && !data;

  const handleCreatePlaylist = async event => {
    event.preventDefault();
    setCreateFeedback(null);

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    if (!trimmedName || !trimmedDescription) {
      setCreateFeedback({
        type: "error",
        message: "Playlist name and description are required.",
      });
      return;
    }

    try {
      await createPlaylist({
        name: trimmedName,
        description: trimmedDescription,
      }).unwrap();
      setName("");
      setDescription("");
      setCreateFeedback({ type: "success", message: "Playlist created." });
    } catch (createError) {
      setCreateFeedback({
        type: "error",
        message:
          createError?.data?.message ||
          "Playlist could not be created. Try again.",
      });
    }
  };

  const handleDeletePlaylist = async playlist => {
    setDeleteFeedback(null);
    try {
      await deletePlaylist(playlist._id).unwrap();
      setDeleteCandidateId(null);
      setDeleteFeedback({
        type: "success",
        message: `"${playlist.name}" was deleted.`,
      });
    } catch (deleteError) {
      setDeleteFeedback({
        type: "error",
        message:
          deleteError?.data?.message ||
          "Playlist could not be deleted. Try again.",
      });
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h1 className="text-2xl font-bold text-white">Playlists</h1>
      </div>

      <form
        onSubmit={handleCreatePlaylist}
        className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5"
      >
        <div>
          <h2 className="text-lg font-semibold text-white">
            Create a playlist
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Give your playlist a name and a short description.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm text-slate-300">
            Name
            <input
              value={name}
              onChange={event => setName(event.target.value)}
              maxLength={100}
              required
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-red-400"
              placeholder="e.g. Watch later"
            />
          </label>
          <label className="block text-sm text-slate-300">
            Description
            <input
              value={description}
              onChange={event => setDescription(event.target.value)}
              maxLength={500}
              required
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-red-400"
              placeholder="What is this playlist for?"
            />
          </label>
        </div>
        {createFeedback && (
          <p
            className={
              createFeedback.type === "error"
                ? "text-sm text-red-300"
                : "text-sm text-emerald-300"
            }
            role={createFeedback.type === "error" ? "alert" : "status"}
          >
            {createFeedback.message}
          </p>
        )}
        <button
          type="submit"
          disabled={isCreating}
          aria-busy={isCreating}
          className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 font-medium text-white transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isCreating ? (
            <InlineSpinner />
          ) : (
            <Plus className="h-4 w-4" aria-hidden="true" />
          )}
          {isCreating ? "Creating..." : "Create playlist"}
        </button>
      </form>

      {deleteFeedback && (
        <p
          className={
            deleteFeedback.type === "error"
              ? "text-sm text-red-300"
              : "text-sm text-emerald-300"
          }
          role={deleteFeedback.type === "error" ? "alert" : "status"}
        >
          {deleteFeedback.message}
        </p>
      )}

      {isLoading ? (
        <VideoGridSkeleton compact />
      ) : error ? (
        <FeedbackState
          type="error"
          title="Playlists could not be loaded"
          description="Try again in a moment."
          onRetry={refetch}
          retrying={isFetching}
        />
      ) : playlists.length === 0 ? (
        <FeedbackState
          title="No playlists yet"
          description="Create a playlist to keep videos organized."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {playlists.map(playlist => {
            const isConfirmingDelete = deleteCandidateId === playlist._id;

            return (
              <div
                key={playlist._id}
                className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900"
              >
                <Link
                  to={`/playlists/${playlist._id}`}
                  className="block p-4 transition hover:bg-slate-800/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-400"
                >
                  <h2 className="text-lg font-semibold text-white">
                    {playlist.name}
                  </h2>
                  <p className="mt-2 text-sm text-slate-400">
                    {playlist.description || "No description"}
                  </p>
                  <p className="mt-3 text-xs tracking-[0.2em] text-slate-500 uppercase">
                    {playlist.videos?.length || 0} videos
                  </p>
                </Link>
                <div className="border-t border-slate-800 px-4 py-3">
                  {isConfirmingDelete ? (
                    <div
                      className="space-y-3"
                      role="group"
                      aria-label={`Confirm deleting ${playlist.name}`}
                    >
                      <p className="text-sm text-slate-300">
                        Delete this playlist? Its videos will not be deleted.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleDeletePlaylist(playlist)}
                          disabled={isDeleting}
                          aria-busy={isDeleting}
                          className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-3 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isDeleting && <InlineSpinner />}
                          {isDeleting ? "Deleting..." : "Confirm delete"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteCandidateId(null);
                            setDeleteFeedback(null);
                            resetDelete();
                          }}
                          disabled={isDeleting}
                          className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 disabled:opacity-60"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteCandidateId(playlist._id);
                        setDeleteFeedback(null);
                        resetDelete();
                      }}
                      disabled={isDeleting}
                      className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm text-red-300 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Delete playlist
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PlaylistsPage;
