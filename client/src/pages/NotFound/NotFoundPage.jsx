import { Link } from "react-router";

const NotFoundPage = () => {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <p className="text-sm tracking-[0.25em] text-red-300 uppercase">404</p>
      <h1 className="text-4xl font-bold text-white">Page not found</h1>
      <p className="max-w-md text-slate-400">
        The page you are looking for may have moved, deleted, or never existed.
      </p>
      <Link
        to="/"
        className="rounded-full bg-red-500 px-4 py-2 font-medium text-white hover:bg-red-400"
      >
        Back home
      </Link>
    </div>
  );
};

export default NotFoundPage;
