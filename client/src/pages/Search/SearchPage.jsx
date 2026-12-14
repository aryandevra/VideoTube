import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import VideoCard from "../../components/common/VideoCard";
import { useGetVideosQuery } from "../../features/videos/videoApi";
import {
  FeedbackState,
  InlineSpinner,
  VideoGridSkeleton,
} from "../../components/common/LoadingStates";

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("query") || "";
  const [page, setPage] = useState(1);
  const [videos, setVideos] = useState([]);
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortType, setSortType] = useState("desc");
  const { currentData, isFetching, error, refetch } = useGetVideosQuery({
    query,
    page,
    limit: 12,
    sortBy,
    sortType,
  });
  const isLoading = isFetching && page === 1 && videos.length === 0;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage(1);
    setVideos([]);
  }, [query, sortBy, sortType]);

  useEffect(() => {
    if (!currentData?.docs) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVideos(previous => {
      if (page === 1) {
        return currentData.docs;
      }

      const seen = new Set(previous.map(video => video._id));
      const additionalVideos = currentData.docs.filter(video => {
        if (seen.has(video._id)) return false;
        seen.add(video._id);
        return true;
      });
      return [...previous, ...additionalVideos];
    });
  }, [currentData, page]);

  const hasNextPage =
    currentData?.hasNextPage ??
    (currentData?.page != null && currentData?.totalPages != null
      ? currentData.page < currentData.totalPages
      : false);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <p className="text-sm tracking-[0.2em] text-slate-400 uppercase">
          Search results
        </p>
        <h1 className="mt-2 text-2xl font-bold text-white">
          {query || "All videos"}
        </h1>
      </div>

      <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <label className="flex items-center gap-2 text-sm text-slate-300">
          Sort by
          <select
            value={sortBy}
            onChange={event => setSortBy(event.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
          >
            <option value="createdAt">Upload date</option>
            <option value="updatedAt">Update date</option>
            <option value="views">Views</option>
            <option value="duration">Duration</option>
            <option value="title">Title</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-300">
          Order
          <select
            value={sortType}
            onChange={event => setSortType(event.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </label>
      </div>

      {isLoading ? (
        <VideoGridSkeleton />
      ) : error ? (
        <FeedbackState
          type="error"
          title="Search could not be completed"
          description="Check your connection and try searching again."
          onRetry={refetch}
          retrying={isFetching}
        />
      ) : videos.length === 0 ? (
        <FeedbackState
          title="No videos found"
          description={
            query
              ? `There are no videos matching "${query}".`
              : "There are no videos to show yet."
          }
        />
      ) : (
        <div className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {videos.map(video => (
              <VideoCard key={video._id} video={video} />
            ))}
          </div>
          {hasNextPage && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setPage(previous => previous + 1)}
                disabled={isFetching}
                aria-busy={isFetching}
                className="inline-flex min-w-32 items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-100 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isFetching && <InlineSpinner />}
                {isFetching ? "Loading..." : "Load more"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchPage;
