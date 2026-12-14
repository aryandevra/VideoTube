import { useGetLikedVideosQuery } from "../../features/likes/likeApi";
import {
  FeedbackState,
  VideoGridSkeleton,
} from "../../components/common/LoadingStates";
import VideoCard from "../../components/common/VideoCard";

const LikedVideosPage = () => {
  const { data, isFetching, error, refetch } = useGetLikedVideosQuery();
  const videos = data || [];
  const isLoading = isFetching && !data;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h1 className="text-2xl font-bold text-white">Liked videos</h1>
      </div>

      {isLoading ? (
        <VideoGridSkeleton />
      ) : error ? (
        <FeedbackState
          type="error"
          title="Liked videos could not be loaded"
          description="Try again in a moment."
          onRetry={refetch}
          retrying={isFetching}
        />
      ) : videos.length === 0 ? (
        <FeedbackState
          title="No liked videos yet"
          description="Videos you like will be collected here."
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

export default LikedVideosPage;
