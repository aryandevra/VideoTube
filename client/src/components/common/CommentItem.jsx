import { useState } from "react";
import { Pencil, ThumbsUp, Trash2 } from "lucide-react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import {
  selectCurrentUser,
  selectIsAuthenticated,
} from "../../features/auth/authSelectors";
import {
  useDeleteCommentMutation,
  useUpdateCommentMutation,
} from "../../features/comments/commentApi";
import { useToggleCommentLikeMutation } from "../../features/likes/likeApi";
import { InlineSpinner } from "./LoadingStates";

const CommentItem = ({ comment, returnTo }) => {
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const [toggleCommentLike, { isLoading: isLiking, error: likeError }] =
    useToggleCommentLikeMutation();
  const [
    updateComment,
    { isLoading: isUpdating, error: updateError, reset: resetUpdate },
  ] = useUpdateCommentMutation();
  const [
    deleteComment,
    { isLoading: isDeleting, error: deleteError, reset: resetDelete },
  ] = useDeleteCommentMutation();
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(comment.content);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const isCommentOwner = Boolean(user?._id && comment.user?._id === user._id);

  const handleLike = async () => {
    try {
      await toggleCommentLike(comment._id).unwrap();
    } catch {
      // The mutation error is rendered beside the comment actions.
    }
  };

  const handleUpdate = async event => {
    event.preventDefault();
    const content = editedContent.trim();
    if (!content) return;

    try {
      await updateComment({ commentId: comment._id, content }).unwrap();
      setIsEditing(false);
    } catch {
      // The mutation error is rendered in the edit form.
    }
  };

  const handleDelete = async () => {
    try {
      await deleteComment({ commentId: comment._id }).unwrap();
      setConfirmDelete(false);
    } catch {
      // The mutation error is rendered beside the confirmation.
    }
  };

  return (
    <article className="flex gap-3 py-4 first:pt-0 last:pb-0">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-800 text-sm font-semibold text-slate-300">
        {comment.user?.avatar?.secureUrl ? (
          <img
            src={comment.user.avatar.secureUrl}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          (comment.user?.name || "U").slice(0, 1).toUpperCase()
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <p className="text-sm font-medium text-slate-200">
            {comment.user?.name || "VideoTube user"}
          </p>
          {comment.createdAt && (
            <time className="text-xs text-slate-500">
              {new Date(comment.createdAt).toLocaleDateString()}
            </time>
          )}
        </div>

        {isEditing ? (
          <form onSubmit={handleUpdate} className="mt-2 space-y-2">
            <textarea
              value={editedContent}
              onChange={event => {
                setEditedContent(event.target.value);
                if (updateError) resetUpdate();
              }}
              maxLength={500}
              rows={3}
              aria-label="Edit comment"
              className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-red-400"
            />
            {updateError && (
              <p className="text-xs text-red-300" role="alert">
                {updateError.data?.message || "Comment could not be updated."}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={!editedContent.trim() || isUpdating}
                aria-busy={isUpdating}
                className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isUpdating && <InlineSpinner />}
                {isUpdating ? "Saving..." : "Save"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditedContent(comment.content);
                  setIsEditing(false);
                  resetUpdate();
                }}
                disabled={isUpdating}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 disabled:opacity-60"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <p className="mt-1 text-sm leading-6 break-words whitespace-pre-wrap text-slate-300">
            {comment.content}
          </p>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-3">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleLike}
              disabled={isLiking}
              aria-busy={isLiking}
              aria-pressed={Boolean(comment.isLiked)}
              className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs transition disabled:cursor-not-allowed disabled:opacity-70 ${
                comment.isLiked
                  ? "text-red-300"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              }`}
            >
              {isLiking ? (
                <InlineSpinner />
              ) : (
                <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {comment.isLiked ? "Liked" : "Like"} ({comment.likeCount || 0})
            </button>
          ) : (
            <Link
              to="/login"
              state={{ from: returnTo }}
              className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            >
              <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
              Like ({comment.likeCount || 0})
            </Link>
          )}

          {isCommentOwner && !isEditing && (
            <>
              <button
                type="button"
                onClick={() => {
                  setEditedContent(comment.content);
                  setIsEditing(true);
                  resetUpdate();
                }}
                className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmDelete(value => !value);
                  resetDelete();
                }}
                className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete
              </button>
            </>
          )}
        </div>

        {likeError && (
          <p className="mt-1 text-xs text-red-300" role="alert">
            {likeError.data?.message || "Comment like could not be updated."}
          </p>
        )}

        {confirmDelete && (
          <div
            className="mt-3 space-y-2 rounded-xl border border-slate-700 bg-slate-950 p-3"
            role="group"
            aria-label="Confirm comment deletion"
          >
            <p className="text-sm text-slate-300">Delete this comment?</p>
            {deleteError && (
              <p className="text-xs text-red-300" role="alert">
                {deleteError.data?.message || "Comment could not be deleted."}
              </p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                aria-busy={isDeleting}
                className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isDeleting && <InlineSpinner />}
                {isDeleting ? "Deleting..." : "Delete comment"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmDelete(false);
                  resetDelete();
                }}
                disabled={isDeleting}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 disabled:opacity-60"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
};

export default CommentItem;
