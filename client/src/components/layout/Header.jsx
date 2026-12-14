import { Bell, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router";
import {
  selectCurrentUser,
  selectIsAuthenticated,
} from "../../features/auth/authSelectors";
import { useLogoutUserMutation } from "../../features/users/userApi";
import { InlineSpinner } from "../common/LoadingStates";

const HamburgerIcon = ({ isOpen }) => (
  <svg
    viewBox="0 0 24 24"
    className="h-5 w-5"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d={isOpen ? "M6 6L18 18M18 6L6 18" : "M4 7H20M4 12H20M4 17H20"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Header = ({ isMenuOpen, onMenuToggle }) => {
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const [logoutUser, { isLoading: isLoggingOut }] = useLogoutUserMutation();
  const [search, setSearch] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationsRef = useRef(null);

  useEffect(() => {
    if (!showNotifications) {
      return undefined;
    }

    const handleOutsidePointerDown = event => {
      if (!notificationsRef.current?.contains(event.target)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsidePointerDown);
    return () =>
      document.removeEventListener("pointerdown", handleOutsidePointerDown);
  }, [showNotifications]);

  const handleSearch = event => {
    event.preventDefault();
    const trimmed = search.trim();

    if (!trimmed) {
      navigate("/");
      return;
    }

    navigate(`/search?query=${encodeURIComponent(trimmed)}`);
  };

  return (
    <header className="relative z-40 border-b border-slate-800 bg-slate-950/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuToggle}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-200 shadow-sm transition hover:bg-slate-800 hover:text-white md:hidden"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-sidebar"
          >
            <HamburgerIcon isOpen={isMenuOpen} />
          </button>
          <Link to="/" className="text-xl font-bold tracking-tight text-white">
            VideoTube
          </Link>
        </div>

        <form
          onSubmit={handleSearch}
          className="hidden flex-1 justify-center md:flex"
        >
          <div className="flex w-full max-w-2xl items-center gap-2 rounded-full border border-slate-700 bg-slate-900 px-4 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search videos"
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-400"
            />
          </div>
        </form>

        <div className="flex items-center gap-3">
          <div ref={notificationsRef} className="relative">
            <button
              type="button"
              onClick={() => setShowNotifications(open => !open)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-700 text-slate-300 hover:bg-slate-800"
              aria-label="Notifications"
              aria-expanded={showNotifications}
              aria-controls="notifications-panel"
            >
              <Bell className="h-4 w-4" />
            </button>
            {showNotifications && (
              <div
                id="notifications-panel"
                className="absolute top-12 right-0 z-50 w-64 rounded-xl border border-slate-700 bg-slate-900 p-4 shadow-xl"
                role="status"
                aria-live="polite"
              >
                <p className="font-medium text-white">
                  You&apos;re all caught up
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  No new notifications.
                </p>
              </div>
            )}
          </div>

          {isAuthenticated && user ? (
            <div className="flex items-center gap-3">
              <Link
                to={`/channel/${user._id}`}
                className="flex items-center gap-2 rounded-full border border-slate-700 px-2 py-1.5 text-sm text-slate-200 hover:bg-slate-800"
              >
                <img
                  src={
                    user.avatar?.secureUrl ||
                    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80"
                  }
                  alt={user.name}
                  className="h-8 w-8 rounded-full object-cover"
                />
                <span className="hidden sm:inline">{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={() => logoutUser()}
                disabled={isLoggingOut}
                aria-busy={isLoggingOut}
                className="inline-flex items-center gap-2 rounded-full bg-red-500 px-3 py-2 text-sm font-medium text-white hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isLoggingOut && <InlineSpinner />}
                {isLoggingOut ? "Signing out..." : "Logout"}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-full border border-slate-700 px-4 py-2 text-sm font-medium text-slate-100 hover:bg-slate-800"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-400"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
