import { AlertCircle, Inbox } from "lucide-react";

const SkeletonBlock = ({ className = "" }) => (
  <div className={`skeleton ${className}`} aria-hidden="true" />
);

export const InlineSpinner = () => (
  <span className="loading-spinner" aria-hidden="true" />
);

export const FullPageLoader = ({ label = "Loading..." }) => (
  <main
    className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-950 text-slate-200"
    role="status"
    aria-live="polite"
  >
    <span className="loading-spinner loading-spinner-lg" aria-hidden="true" />
    <p>{label}</p>
  </main>
);

export const VideoGridSkeleton = ({ count = 6, compact = false }) => (
  <div
    className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
    role="status"
    aria-label="Loading videos"
    aria-busy="true"
  >
    {Array.from({ length: count }, (_item, index) => (
      <article
        key={index}
        className={`overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 ${
          compact ? "p-3" : ""
        }`}
        aria-hidden="true"
      >
        <SkeletonBlock
          className={compact ? "h-40 w-full rounded-xl" : "h-52 w-full"}
        />
        {compact ? (
          <div className="mt-3 space-y-3">
            <SkeletonBlock className="h-4 w-3/4 rounded" />
            <SkeletonBlock className="h-3 w-1/2 rounded" />
          </div>
        ) : (
          <div className="flex gap-3 p-3">
            <SkeletonBlock className="h-10 w-10 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2">
              <SkeletonBlock className="h-4 w-full rounded" />
              <SkeletonBlock className="h-3 w-2/3 rounded" />
              <SkeletonBlock className="h-3 w-1/2 rounded" />
            </div>
          </div>
        )}
      </article>
    ))}
    <span className="sr-only">Loading video results</span>
  </div>
);

export const CommentListSkeleton = ({ count = 3 }) => (
  <div
    className="space-y-5"
    role="status"
    aria-label="Loading comments"
    aria-busy="true"
  >
    {Array.from({ length: count }, (_item, index) => (
      <div key={index} className="flex gap-3" aria-hidden="true">
        <SkeletonBlock className="h-10 w-10 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2">
          <SkeletonBlock className="h-3 w-1/3 rounded" />
          <SkeletonBlock className="h-4 w-full rounded" />
          <SkeletonBlock className="h-4 w-4/5 rounded" />
        </div>
      </div>
    ))}
    <span className="sr-only">Loading comments</span>
  </div>
);

export const ChannelPageSkeleton = () => (
  <div
    className="space-y-6"
    role="status"
    aria-label="Loading channel"
    aria-busy="true"
  >
    <SkeletonBlock className="h-52 w-full rounded-2xl" />
    <div className="flex items-center gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <SkeletonBlock className="h-16 w-16 shrink-0 rounded-full" />
      <div className="flex-1 space-y-3">
        <SkeletonBlock className="h-6 w-1/3 rounded" />
        <SkeletonBlock className="h-4 w-1/4 rounded" />
        <SkeletonBlock className="h-3 w-1/2 rounded" />
      </div>
    </div>
    <span className="sr-only">Loading channel details</span>
  </div>
);

export const WatchPageSkeleton = () => (
  <div
    className="space-y-6"
    role="status"
    aria-label="Loading video"
    aria-busy="true"
  >
    <SkeletonBlock className="aspect-video w-full rounded-2xl" />
    <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex items-center gap-3">
        <SkeletonBlock className="h-12 w-12 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <SkeletonBlock className="h-5 w-2/3 rounded" />
          <SkeletonBlock className="h-3 w-1/3 rounded" />
        </div>
      </div>
      <SkeletonBlock className="h-24 w-full rounded-xl" />
    </div>
    <span className="sr-only">Loading video details</span>
  </div>
);

export const StudioPageSkeleton = () => (
  <div
    className="space-y-6"
    role="status"
    aria-label="Loading studio"
    aria-busy="true"
  >
    <SkeletonBlock className="h-24 w-full rounded-2xl" />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_item, index) => (
        <div
          key={index}
          className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5"
        >
          <SkeletonBlock className="h-3 w-1/2 rounded" />
          <SkeletonBlock className="h-7 w-1/3 rounded" />
        </div>
      ))}
    </div>
    <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <SkeletonBlock className="h-6 w-1/3 rounded" />
      {Array.from({ length: 3 }, (_item, index) => (
        <SkeletonBlock key={index} className="h-16 w-full rounded-xl" />
      ))}
    </div>
    <span className="sr-only">Loading studio dashboard</span>
  </div>
);

export const FeedbackState = ({
  type = "empty",
  title,
  description,
  onRetry,
  retrying = false,
}) => (
  <div
    className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border border-slate-800 bg-slate-900 px-6 py-10 text-center"
    role={type === "error" ? "alert" : "status"}
  >
    <span
      className={`flex h-10 w-10 items-center justify-center rounded-full ${
        type === "error"
          ? "bg-red-500/10 text-red-300"
          : "bg-slate-800 text-slate-300"
      }`}
    >
      {type === "error" ? (
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      ) : (
        <Inbox className="h-5 w-5" aria-hidden="true" />
      )}
    </span>
    <h2 className="text-base font-semibold text-white">{title}</h2>
    {description && (
      <p className="max-w-md text-sm text-slate-400">{description}</p>
    )}
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        aria-busy={retrying}
        className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-100 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {retrying && <InlineSpinner />}
        {retrying ? "Retrying..." : "Try again"}
      </button>
    )}
  </div>
);

export const PageTransition = ({ children, pageKey }) => (
  <div key={pageKey} className="page-enter">
    {children}
  </div>
);

export { SkeletonBlock };
