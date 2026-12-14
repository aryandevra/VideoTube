import { useRef, useState } from "react";
import { Pencil, Plus, Trash2, Upload } from "lucide-react";
import {
  useGetChannelStatsQuery,
  useGetChannelVideosQuery,
} from "../../features/dashboard/dashboardApi";
import {
  useDeleteVideoMutation,
  usePublishVideoMutation,
  useUpdateVideoMutation,
} from "../../features/videos/videoApi";
import {
  FeedbackState,
  InlineSpinner,
  StudioPageSkeleton,
} from "../../components/common/LoadingStates";

const StudioPage = () => {
  const uploadVideoInputRef = useRef(null);
  const uploadThumbnailInputRef = useRef(null);
  const [publishVideo, { isLoading: isPublishing }] = usePublishVideoMutation();
  const [updateVideo, { isLoading: isUpdating, reset: resetUpdate }] =
    useUpdateVideoMutation();
  const [deleteVideo, { isLoading: isDeleting, reset: resetDelete }] =
    useDeleteVideoMutation();
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    title: "",
    description: "",
    visibility: "public",
    video: null,
    thumbnail: null,
  });
  const [uploadFeedback, setUploadFeedback] = useState(null);
  const [editingVideoId, setEditingVideoId] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [deleteConfirmVideoId, setDeleteConfirmVideoId] = useState(null);
  const [actionFeedback, setActionFeedback] = useState(null);
  const {
    data: stats,
    isFetching: statsFetching,
    error: statsError,
    refetch: refetchStats,
  } = useGetChannelStatsQuery();
  const {
    data: videos,
    isFetching: videosFetching,
    error: videosError,
    refetch: refetchVideos,
  } = useGetChannelVideosQuery();

  const handleEditStart = video => {
    setEditingVideoId(video._id);
    setEditForm({
      title: video.title,
      description: video.description || "",
      visibility: video.isPublished ? "public" : "private",
    });
    setThumbnailFile(null);
    setDeleteConfirmVideoId(null);
    setActionFeedback(null);
    resetUpdate();
  };

  const handleEditSubmit = async event => {
    event.preventDefault();
    const title = editForm.title.trim();
    if (!title) {
      setActionFeedback({ type: "error", message: "Video title is required." });
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", editForm.description.trim());
    formData.append("visibility", editForm.visibility);
    if (thumbnailFile) {
      formData.append("thumbnail", thumbnailFile);
    }

    setActionFeedback(null);
    try {
      await updateVideo({ videoId: editingVideoId, formData }).unwrap();
      setEditingVideoId(null);
      setEditForm(null);
      setThumbnailFile(null);
      setActionFeedback({
        type: "success",
        message: "Video updated successfully.",
      });
    } catch (error) {
      setActionFeedback({
        type: "error",
        message:
          error?.data?.message || "Video could not be updated. Try again.",
      });
    }
  };

  const handleDeleteVideo = async videoId => {
    setActionFeedback(null);
    try {
      await deleteVideo(videoId).unwrap();
      setDeleteConfirmVideoId(null);
      setActionFeedback({
        type: "success",
        message: "Video deleted successfully.",
      });
    } catch (error) {
      setActionFeedback({
        type: "error",
        message:
          error?.data?.message || "Video could not be deleted. Try again.",
      });
    }
  };

  const handleUploadSubmit = async event => {
    event.preventDefault();
    setUploadFeedback(null);

    const title = uploadForm.title.trim();
    if (!title || !uploadForm.video || !uploadForm.thumbnail) {
      setUploadFeedback({
        type: "error",
        message: "Add a title, video file, and thumbnail before uploading.",
      });
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", uploadForm.description.trim());
    formData.append("visibility", uploadForm.visibility);
    formData.append("video", uploadForm.video);
    formData.append("thumbnail", uploadForm.thumbnail);

    try {
      await publishVideo(formData).unwrap();
      setUploadForm({
        title: "",
        description: "",
        visibility: "public",
        video: null,
        thumbnail: null,
      });
      if (uploadVideoInputRef.current) {
        uploadVideoInputRef.current.value = "";
      }
      if (uploadThumbnailInputRef.current) {
        uploadThumbnailInputRef.current.value = "";
      }
      setUploadFeedback({
        type: "success",
        message: "Video uploaded successfully.",
      });
    } catch (error) {
      setUploadFeedback({
        type: "error",
        message:
          error?.data?.message || "Video could not be uploaded. Try again.",
      });
    }
  };

  if ((statsFetching && !stats) || (videosFetching && !videos)) {
    return <StudioPageSkeleton />;
  }

  if (statsError || videosError) {
    return (
      <FeedbackState
        type="error"
        title="Studio data could not be loaded"
        description="Try again to refresh your channel dashboard."
        onRetry={() => {
          refetchStats();
          refetchVideos();
        }}
        retrying={statsFetching || videosFetching}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h1 className="text-2xl font-bold text-white">Creator studio</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          ["Videos", stats?.totalVideos || 0],
          ["Subscribers", stats?.totalSubscribers || 0],
          ["Likes", stats?.totalLikes || 0],
          ["Views", stats?.totalViews || 0],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
          >
            <p className="text-sm text-slate-400">{label}</p>
            <p className="mt-2 text-2xl font-bold text-white">{value}</p>
          </div>
        ))}
      </div>

      <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-white">Upload a video</h2>
            <p className="mt-1 text-sm text-slate-400">
              Publish a video to your channel.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsUploadOpen(open => !open);
              setUploadFeedback(null);
            }}
            aria-expanded={isUploadOpen}
            className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 font-medium text-white transition hover:bg-red-400"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {isUploadOpen ? "Close upload form" : "Upload video"}
          </button>
        </div>
        {isUploadOpen && (
          <form
            onSubmit={handleUploadSubmit}
            className="grid gap-4 border-t border-slate-800 pt-4 md:grid-cols-2"
          >
            <label className="block text-sm text-slate-300 md:col-span-2">
              Title
              <input
                value={uploadForm.title}
                onChange={event =>
                  setUploadForm({ ...uploadForm, title: event.target.value })
                }
                maxLength={100}
                required
                disabled={isPublishing}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-red-400"
              />
            </label>
            <label className="block text-sm text-slate-300 md:col-span-2">
              Description
              <textarea
                value={uploadForm.description}
                onChange={event =>
                  setUploadForm({
                    ...uploadForm,
                    description: event.target.value,
                  })
                }
                maxLength={500}
                rows={3}
                disabled={isPublishing}
                className="mt-1 w-full resize-y rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-red-400"
              />
            </label>
            <label className="block text-sm text-slate-300">
              Video file
              <input
                ref={uploadVideoInputRef}
                type="file"
                accept="video/*"
                required
                disabled={isPublishing}
                onChange={event => {
                  const file = event.target.files?.[0] || null;
                  if (file && !file.type.startsWith("video/")) {
                    setUploadForm({ ...uploadForm, video: null });
                    setUploadFeedback({
                      type: "error",
                      message: "Choose a valid video file.",
                    });
                    event.target.value = "";
                    return;
                  }
                  setUploadForm({ ...uploadForm, video: file });
                  setUploadFeedback(null);
                }}
                className="mt-1 block w-full text-sm text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-800 file:px-3 file:py-2 file:text-slate-200"
              />
            </label>
            <label className="block text-sm text-slate-300">
              Thumbnail
              <input
                ref={uploadThumbnailInputRef}
                type="file"
                accept="image/*"
                required
                disabled={isPublishing}
                onChange={event => {
                  const file = event.target.files?.[0] || null;
                  if (file && !file.type.startsWith("image/")) {
                    setUploadForm({ ...uploadForm, thumbnail: null });
                    setUploadFeedback({
                      type: "error",
                      message: "Choose a valid image file for the thumbnail.",
                    });
                    event.target.value = "";
                    return;
                  }
                  setUploadForm({ ...uploadForm, thumbnail: file });
                  setUploadFeedback(null);
                }}
                className="mt-1 block w-full text-sm text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-800 file:px-3 file:py-2 file:text-slate-200"
              />
            </label>
            <label className="block text-sm text-slate-300">
              Visibility
              <select
                value={uploadForm.visibility}
                onChange={event =>
                  setUploadForm({
                    ...uploadForm,
                    visibility: event.target.value,
                  })
                }
                disabled={isPublishing}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-red-400"
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </label>
            {uploadFeedback && (
              <p
                className={`self-center text-sm ${uploadFeedback.type === "error" ? "text-red-300" : "text-emerald-300"}`}
                role={uploadFeedback.type === "error" ? "alert" : "status"}
              >
                {uploadFeedback.message}
              </p>
            )}
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={isPublishing}
                aria-busy={isPublishing}
                className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 font-medium text-white transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isPublishing ? (
                  <InlineSpinner />
                ) : (
                  <Upload className="h-4 w-4" aria-hidden="true" />
                )}
                {isPublishing ? "Uploading..." : "Publish video"}
              </button>
            </div>
          </form>
        )}
      </section>

      <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <h2 className="text-xl font-semibold text-white">Your videos</h2>
        {actionFeedback && (
          <p
            className={
              actionFeedback.type === "error"
                ? "text-sm text-red-300"
                : "text-sm text-emerald-300"
            }
            role={actionFeedback.type === "error" ? "alert" : "status"}
          >
            {actionFeedback.message}
          </p>
        )}
        {(videos || []).length === 0 ? (
          <FeedbackState
            title="No uploads yet"
            description="Your published videos will appear here."
          />
        ) : (
          (videos || []).map(video => (
            <article
              key={video._id}
              className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  {video.thumbnail?.secureUrl && (
                    <img
                      src={video.thumbnail.secureUrl}
                      alt=""
                      className="h-14 w-24 shrink-0 rounded-lg object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-medium text-white">
                      {video.title}
                    </p>
                    <p className="text-sm text-slate-400">
                      {video.views || 0} views
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-slate-700 px-2 py-1 text-xs text-slate-300">
                    {video.isPublished ? "Published" : "Private"}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleEditStart(video)}
                    disabled={isUpdating || isDeleting}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteConfirmVideoId(video._id);
                      setEditingVideoId(null);
                      setEditForm(null);
                      setActionFeedback(null);
                      resetDelete();
                    }}
                    disabled={isUpdating || isDeleting}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-sm text-red-300 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Delete
                  </button>
                </div>
              </div>

              {editingVideoId === video._id && editForm && (
                <form
                  onSubmit={handleEditSubmit}
                  className="grid gap-3 border-t border-slate-800 pt-3"
                >
                  <label className="block text-sm text-slate-300">
                    Title
                    <input
                      value={editForm.title}
                      onChange={event =>
                        setEditForm({ ...editForm, title: event.target.value })
                      }
                      maxLength={100}
                      required
                      disabled={isUpdating}
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-red-400"
                    />
                  </label>
                  <label className="block text-sm text-slate-300">
                    Description
                    <textarea
                      value={editForm.description}
                      onChange={event =>
                        setEditForm({
                          ...editForm,
                          description: event.target.value,
                        })
                      }
                      maxLength={500}
                      rows={3}
                      disabled={isUpdating}
                      className="mt-1 w-full resize-y rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-red-400"
                    />
                  </label>
                  <label className="block text-sm text-slate-300">
                    Visibility
                    <select
                      value={editForm.visibility}
                      onChange={event =>
                        setEditForm({
                          ...editForm,
                          visibility: event.target.value,
                        })
                      }
                      disabled={isUpdating}
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-red-400"
                    >
                      <option value="public">Public</option>
                      <option value="private">Private</option>
                    </select>
                  </label>
                  <label className="block text-sm text-slate-300">
                    Replace thumbnail (optional)
                    <input
                      type="file"
                      accept="image/*"
                      disabled={isUpdating}
                      onChange={event => {
                        const file = event.target.files?.[0] || null;
                        if (file && !file.type.startsWith("image/")) {
                          setThumbnailFile(null);
                          setActionFeedback({
                            type: "error",
                            message: "Choose a valid image file.",
                          });
                          event.target.value = "";
                          return;
                        }
                        setThumbnailFile(file);
                        setActionFeedback(null);
                      }}
                      className="mt-1 block w-full text-sm text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-800 file:px-3 file:py-2 file:text-slate-200"
                    />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="submit"
                      disabled={
                        isUpdating || isDeleting || !editForm.title.trim()
                      }
                      aria-busy={isUpdating}
                      className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-3 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isUpdating && <InlineSpinner />}
                      {isUpdating ? "Saving..." : "Save changes"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingVideoId(null);
                        setEditForm(null);
                        setThumbnailFile(null);
                        setActionFeedback(null);
                      }}
                      disabled={isUpdating}
                      className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 disabled:opacity-60"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {deleteConfirmVideoId === video._id && (
                <div
                  className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-3"
                  role="group"
                  aria-label={`Confirm deleting ${video.title}`}
                >
                  <p className="text-sm text-slate-300">
                    Delete this video? This cannot be undone.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleDeleteVideo(video._id)}
                      disabled={isDeleting || isUpdating}
                      aria-busy={isDeleting}
                      className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-3 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isDeleting && <InlineSpinner />}
                      {isDeleting ? "Deleting..." : "Confirm delete"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteConfirmVideoId(null);
                        setActionFeedback(null);
                      }}
                      disabled={isDeleting}
                      className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 disabled:opacity-60"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
};

export default StudioPage;
