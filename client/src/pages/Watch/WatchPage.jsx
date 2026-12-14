import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { useSelector } from "react-redux";
import {
  selectCurrentUser,
  selectIsAuthenticated,
} from "../../features/auth/authSelectors";
import {
  useAddCommentMutation,
  useGetVideoCommentsQuery,
} from "../../features/comments/commentApi";
import { useGetUserChannelQuery } from "../../features/users/userApi";
import { useGetVideoByIdQuery } from "../../features/videos/videoApi";
import {
  CommentListSkeleton,
  FeedbackState,
  InlineSpinner,
  WatchPageSkeleton,
} from "../../components/common/LoadingStates";
import CommentItem from "../../components/common/CommentItem";
import SubscribeButton from "../../components/common/SubscribeButton";
import VideoEngagementActions from "../../components/common/VideoEngagementActions";

const WatchPage = () => {
  const { videoId } = useParams();
  const location = useLocation();
  const currentUser = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const {
    currentData: video,
    isFetching,
    error,
    refetch,
  } = useGetVideoByIdQuery(videoId);
  const isLoading = isFetching && !video;
  const { currentData: channelData, isError: channelError } =
    useGetUserChannelQuery(video?.owner?._id || video?.owner?.username, {
      skip: !video?.owner?._id && !video?.owner?.username,
    });
  const [comments, setComments] = useState([]);
  const [commentPage, setCommentPage] = useState(1);
  const [commentText, setCommentText] = useState("");
  const [playbackError, setPlaybackError] = useState("");
  const videoRef = useRef(null);
  const {
    currentData: commentsPage,
    isFetching: commentsFetching,
    error: commentsError,
    refetch: refetchComments,
  } = useGetVideoCommentsQuery(
    { videoId, page: commentPage, limit: 10 },
    { skip: !videoId || !video }
  );
  const [
    addComment,
    { isLoading: isSubmittingComment, error: submitError, reset },
  ] = useAddCommentMutation();
  const commentsLoading =
    commentsFetching && commentPage === 1 && comments.length === 0;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCommentPage(1);
    setComments([]);
  }, [videoId]);

  useEffect(() => {
    if (!commentsPage?.docs) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setComments(previous => {
      if (commentPage === 1) {
        const seen = new Set();
        return commentsPage.docs.filter(comment => {
          if (seen.has(comment._id)) return false;
          seen.add(comment._id);
          return true;
        });
      }

      const seen = new Set(previous.map(comment => comment._id));
      const additionalComments = commentsPage.docs.filter(comment => {
        if (seen.has(comment._id)) return false;
        seen.add(comment._id);
        return true;
      });
      return [...previous, ...additionalComments];
    });
  }, [commentsPage, commentPage]);

  useEffect(() => {
    const handleSpaceKey = event => {
      if (
        (event.code !== "Space" && event.key !== " ") ||
        event.repeat ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      ) {
        return;
      }

      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.closest(
          "input, textarea, select, button, a, [contenteditable='true'], [role='button']"
        )
      ) {
        return;
      }

      const player = videoRef.current;
      if (!player) return;

      event.preventDefault();
      setPlaybackError("");

      if (player.paused) {
        try {
          player.play()?.catch(() => {
            setPlaybackError(
              "Playback could not start. Use the player controls to try again."
            );
          });
        } catch {
          setPlaybackError(
            "Playback could not start. Use the player controls to try again."
          );
        }
      } else {
        player.pause();
      }
    };

    window.addEventListener("keydown", handleSpaceKey);
    return () => window.removeEventListener("keydown", handleSpaceKey);
  }, []);

  if (isLoading) {
    return <WatchPageSkeleton />;
  }

  if (error || !video) {
    return (
      <FeedbackState
        type="error"
        title="This video could not be loaded"
        description="Try again, or return to the video list."
        onRetry={refetch}
        retrying={isFetching}
      />
    );
  }

  const handleCommentSubmit = async event => {
    event.preventDefault();
    const content = commentText.trim();
    if (!content) return;

    try {
      const createdComment = await addComment({ videoId, content }).unwrap();
      setCommentText("");
      setCommentPage(1);
      setComments(previous => [
        createdComment,
        ...previous.filter(comment => comment._id !== createdComment._id),
      ]);
    } catch {
      // The mutation error is rendered below.
    }
  };

  const hasNextComments =
    commentsPage?.hasNextPage ??
    (commentsPage?.page != null && commentsPage?.totalPages != null
      ? commentsPage.page < commentsPage.totalPages
      : false);

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
        <video
          ref={videoRef}
          controls
          src={video.videoFile?.secureUrl}
          className="aspect-video w-full bg-black"
          poster={video.thumbnail?.secureUrl}
          onPlay={() => setPlaybackError("")}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {playbackError ? (
          <p className="text-sm text-red-300" role="alert">
            {playbackError}
          </p>
        ) : (
          <span />
        )}
        <p className="text-xs text-slate-500">
          Press{" "}
          <kbd className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-slate-300">
            Space
          </kbd>{" "}
          to play or pause
        </p>
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div className="flex items-center gap-3">
          <Link
            to={`/channel/${video.owner?._id || video.owner?.username}`}
            aria-label={`View ${video.owner?.name || "channel"}`}
            className="shrink-0 rounded-full"
          >
            <img
              src={
                video.owner?.avatar?.secureUrl ||
                "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80"
              }
              alt={video.owner?.name || "Channel"}
              className="h-12 w-12 rounded-full object-cover"
            />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold text-white">{video.title}</h1>
            <Link
              to={`/channel/${video.owner?._id || video.owner?.username}`}
              className="text-sm text-slate-400 hover:text-slate-200"
            >
              {video.owner?.name || "Unknown creator"}
            </Link>
          </div>
          {channelData?.channel && (
            <SubscribeButton
              channelId={channelData.channel._id}
              isSubscribed={channelData.isSubscribed}
              isAuthenticated={isAuthenticated}
              isOwnChannel={currentUser?._id === channelData.channel._id}
              returnTo={location}
            />
          )}
        </div>

        <p className="rounded-xl bg-slate-800 p-4 text-sm leading-6 text-slate-200">
          {video.description || "No description provided."}
        </p>
        {channelError && (
          <p className="text-sm text-red-300" role="alert">
            Subscription details could not be loaded.
          </p>
        )}
      </div>

      <VideoEngagementActions
        video={video}
        user={currentUser}
        isAuthenticated={isAuthenticated}
        returnTo={location}
      />

      <section className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div>
          <h2 className="text-xl font-semibold text-white">Comments</h2>
          {commentsPage?.totalDocs != null && (
            <p className="mt-1 text-sm text-slate-400">
              {commentsPage.totalDocs} comments
            </p>
          )}
        </div>

        {isAuthenticated ? (
          <form onSubmit={handleCommentSubmit} className="space-y-3">
            <label className="sr-only" htmlFor="video-comment">
              Add a comment
            </label>
            <textarea
              id="video-comment"
              value={commentText}
              onChange={event => {
                setCommentText(event.target.value);
                if (submitError) reset();
              }}
              maxLength={500}
              rows={3}
              placeholder="Share your thoughts..."
              className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500 focus:border-red-400"
            />
            {submitError && (
              <p className="text-sm text-red-300" role="alert">
                {submitError.data?.message ||
                  "Your comment could not be posted. Try again."}
              </p>
            )}
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                {commentText.length}/500
              </span>
              <button
                type="submit"
                disabled={!commentText.trim() || isSubmittingComment}
                aria-busy={isSubmittingComment}
                className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmittingComment && <InlineSpinner />}
                {isSubmittingComment ? "Posting..." : "Comment"}
              </button>
            </div>
          </form>
        ) : (
          <p className="text-sm text-slate-400">
            <Link
              to="/login"
              state={{ from: location }}
              className="font-medium text-red-300 hover:text-red-200"
            >
              Sign in
            </Link>{" "}
            to join the conversation.
          </p>
        )}

        {commentsLoading ? (
          <CommentListSkeleton />
        ) : commentsError ? (
          comments.length === 0 ? (
            <FeedbackState
              type="error"
              title="Comments could not be loaded"
              description="Try loading the comments again."
              onRetry={refetchComments}
              retrying={commentsFetching}
            />
          ) : (
            <p className="text-sm text-red-300" role="alert">
              More comments could not be loaded.{" "}
              <button
                type="button"
                onClick={refetchComments}
                disabled={commentsFetching}
                className="font-medium text-red-200 underline underline-offset-2 disabled:opacity-60"
              >
                Try again
              </button>
            </p>
          )
        ) : comments.length === 0 ? (
          <FeedbackState
            title="No comments yet"
            description="Be the first to share a thought about this video."
          />
        ) : (
          <>
            <div className="divide-y divide-slate-800">
              {comments.map(comment => (
                <CommentItem
                  key={comment._id}
                  comment={comment}
                  returnTo={location}
                />
              ))}
            </div>
            {hasNextComments && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setCommentPage(previous => previous + 1)}
                  disabled={commentsFetching}
                  aria-busy={commentsFetching}
                  className="inline-flex min-w-32 items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-100 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {commentsFetching && <InlineSpinner />}
                  {commentsFetching ? "Loading..." : "Load more comments"}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};

export default WatchPage;
