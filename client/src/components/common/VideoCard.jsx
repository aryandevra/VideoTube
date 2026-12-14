import { Clock3 } from "lucide-react";
import { Link } from "react-router";

const formatDuration = seconds => {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return "0:00";
  }

  const totalSeconds = Math.floor(seconds);
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  return `${mins}:${String(secs).padStart(2, "0")}`;
};

const VideoCard = ({ video }) => {
  if (!video) {
    return null;
  }

  const owner = video.owner || {};
  const creatorName = owner.name || "Unknown creator";
  const creatorAvatar = owner.avatar?.secureUrl;
  const uploadedAt = video.createdAt
    ? String(video.createdAt).slice(0, 10)
    : "Recently";

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-sm shadow-slate-950/30 transition hover:border-slate-700 hover:bg-slate-800/80">
      <Link to={`/watch/${video._id}`} className="block">
        <div className="relative">
          <img
            src={
              video.thumbnail?.secureUrl ||
              "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=900&q=80"
            }
            alt={video.title}
            className="h-52 w-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 flex justify-end bg-gradient-to-t from-slate-950 to-transparent px-3 pt-12 pb-3 text-xs text-white">
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2 py-1">
              <Clock3 className="h-3.5 w-3.5" />
              {formatDuration(video.duration)}
            </span>
          </div>
        </div>
      </Link>

      <div className="space-y-3 p-3">
        <div className="flex gap-3">
          <Link
            to={`/channel/${owner._id || owner.username}`}
            aria-label={`View ${creatorName}'s channel`}
            className="shrink-0 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-400"
          >
            {creatorAvatar ? (
              <img
                src={creatorAvatar}
                alt={`${creatorName} avatar`}
                className="h-10 w-10 rounded-full object-cover"
              />
            ) : (
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 text-sm font-semibold text-slate-300"
                aria-label={`${creatorName} avatar unavailable`}
              >
                {creatorName.slice(0, 1).toUpperCase()}
              </div>
            )}
          </Link>
          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-2 text-sm font-semibold text-white">
              {video.title}
            </h3>
            <Link
              to={`/channel/${owner._id || owner.username}`}
              className="mt-1 block text-xs text-slate-400 hover:text-slate-200"
            >
              {creatorName}
            </Link>
            <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-400">
              <span>{video.views || 0} views</span>
              <span>•</span>
              <span>{uploadedAt}</span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

export default VideoCard;
