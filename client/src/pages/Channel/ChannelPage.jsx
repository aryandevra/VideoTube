import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router";
import { useSelector } from "react-redux";
import { useGetUserChannelQuery } from "../../features/users/userApi";
import {
  ChannelPageSkeleton,
  FeedbackState,
  InlineSpinner,
  VideoGridSkeleton,
} from "../../components/common/LoadingStates";
import {
  selectCurrentUser,
  selectIsAuthenticated,
} from "../../features/auth/authSelectors";
import SubscribeButton from "../../components/common/SubscribeButton";
import VideoCard from "../../components/common/VideoCard";
import { useGetVideosQuery } from "../../features/videos/videoApi";

const ChannelPage = () => {
  const { channelId } = useParams();
  const location = useLocation();
  const currentUser = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const {
    currentData: data,
    isFetching,
    error,
    refetch,
  } = useGetUserChannelQuery(channelId);
  const channel = data?.channel;
  const isLoading = isFetching && !data;
  const [page, setPage] = useState(1);
  const [videos, setVideos] = useState([]);
  const {
    currentData: videosPage,
    isFetching: videosFetching,
    error: videosError,
    refetch: refetchVideos,
  } = useGetVideosQuery(
    {
      userId: channel?._id,
      page,
      limit: 12,
      sortBy: "createdAt",
      sortType: "desc",
    },
    { skip: !channelId || !channel }
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage(1);
    setVideos([]);
  }, [channelId]);

  useEffect(() => {
    if (!videosPage?.docs) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVideos(previous => {
      if (page === 1) return videosPage.docs;
      const seen = new Set(previous.map(video => video._id));
      return [
        ...previous,
        ...videosPage.docs.filter(video => {
          if (seen.has(video._id)) return false;
          seen.add(video._id);
          return true;
        }),
      ];
    });
  }, [videosPage, page]);

  if (isLoading) {
    return <ChannelPageSkeleton />;
  }

  if (error || !channel) {
    const notFound = error?.status === 404;
    return (
      <FeedbackState
        type="error"
        title={notFound ? "Channel not found" : "Channel could not be loaded"}
        description={
          notFound
            ? "The channel may no longer exist."
            : "The channel may be temporarily unavailable."
        }
        onRetry={refetch}
        retrying={isFetching}
      />
    );
  }

  const hasNextPage =
    videosPage?.hasNextPage ??
    (videosPage?.page != null && videosPage?.totalPages != null
      ? videosPage.page < videosPage.totalPages
      : false);
  const videosLoading = videosFetching && page === 1 && videos.length === 0;

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-2xl border border-slate-800">
        <img
          src={
            channel.coverImage?.secureUrl ||
            "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80"
          }
          alt={channel.name}
          className="h-52 w-full object-cover"
        />
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:flex-row sm:items-center sm:justify-between">
        <img
          src={
            channel.avatar?.secureUrl ||
            "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80"
          }
          alt={channel.name}
          className="h-16 w-16 rounded-full object-cover"
        />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold text-white">{channel.name}</h1>
          <p className="text-sm text-slate-400">@{channel.username}</p>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
            {channel.description ||
              "This channel has not added a description yet."}
          </p>
          <div className="mt-2 flex gap-4 text-sm text-slate-300">
            <span>{data.subscribersCount || 0} subscribers</span>
            <span>{data.subscribedCount || 0} subscriptions</span>
          </div>
        </div>
        <SubscribeButton
          channelId={channel._id}
          isSubscribed={data.isSubscribed}
          isAuthenticated={isAuthenticated}
          isOwnChannel={currentUser?._id === channel._id}
          returnTo={location}
        />
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white">Videos</h2>
        {videosLoading ? (
          <VideoGridSkeleton />
        ) : videosError ? (
          <FeedbackState
            type="error"
            title="Channel videos could not be loaded"
            description="Try loading this channel's videos again."
            onRetry={refetchVideos}
            retrying={videosFetching}
          />
        ) : videos.length === 0 ? (
          <FeedbackState
            title="No public videos yet"
            description="This channel has not published any videos."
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
                  disabled={videosFetching}
                  aria-busy={videosFetching}
                  className="inline-flex min-w-32 items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-100 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {videosFetching && <InlineSpinner />}
                  {videosFetching ? "Loading..." : "Load more"}
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default ChannelPage;
