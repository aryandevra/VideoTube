import { useGetWatchHistoryQuery } from "../../features/users/userApi";
import {
  FeedbackState,
  VideoGridSkeleton,
} from "../../components/common/LoadingStates";
import VideoCard from "../../components/common/VideoCard";

const HistoryPage = () => {
  const { data, isFetching, error, refetch } = useGetWatchHistoryQuery();
  const videos = data || [];
  const isLoading = isFetching && !data;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h1 className="text-2xl font-bold text-white">Watch history</h1>
      </div>

      {isLoading ? (
        <VideoGridSkeleton />
      ) : error ? (
        <FeedbackState
          type="error"
          title="Watch history could not be loaded"
          description="Try again in a moment."
          onRetry={refetch}
          retrying={isFetching}
        />
      ) : videos.length === 0 ? (
        <FeedbackState
          title="Your history is empty"
          description="Videos you watch will appear here."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {videos.map(video => (
            <VideoCard key={video._id} video={video} />
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
