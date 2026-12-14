import { ArrowRight, Clock3, ListVideo, ThumbsUp } from "lucide-react";
import { Link } from "react-router";

const LibraryPage = () => {
  const sections = [
    {
      title: "Liked videos",
      description: "Find the videos you've liked.",
      to: "/liked-videos",
      icon: ThumbsUp,
    },
    {
      title: "Playlists",
      description: "Open and manage your saved playlists.",
      to: "/playlists",
      icon: ListVideo,
    },
    {
      title: "Watch history",
      description: "Continue from videos you've watched.",
      to: "/history",
      icon: Clock3,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h1 className="text-2xl font-bold text-white">Your library</h1>
        <p className="mt-2 text-slate-400">
          Find your liked videos, saved playlists, and watch history.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {sections.map(({ title, description, to, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="group rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:border-slate-700 hover:bg-slate-800/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-400"
          >
            <div className="flex items-start justify-between gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10 text-red-300">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <ArrowRight
                className="h-5 w-5 text-slate-500 transition group-hover:translate-x-1 group-hover:text-white"
                aria-hidden="true"
              />
            </div>
            <h2 className="mt-5 text-lg font-semibold text-white">{title}</h2>
            <p className="mt-2 text-sm text-slate-400">{description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default LibraryPage;
