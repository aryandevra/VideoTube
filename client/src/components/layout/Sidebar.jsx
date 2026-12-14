import {
  History,
  Home,
  Library,
  PlaySquare,
  Settings,
  ThumbsUp,
  Tv,
} from "lucide-react";
import { NavLink } from "react-router";

const navItems = [
  { to: "/", label: "Home", icon: Home },
  { to: "/library", label: "Library", icon: Library },
  { to: "/history", label: "History", icon: History },
  { to: "/liked-videos", label: "Liked videos", icon: ThumbsUp },
  { to: "/playlists", label: "Playlists", icon: PlaySquare },
  { to: "/studio", label: "Studio", icon: Tv },
  { to: "/settings", label: "Settings", icon: Settings },
];

const Sidebar = ({ isOpen, onClose }) => {
  const navClassName = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
      isActive
        ? "bg-red-500/15 text-red-300 ring-1 ring-red-500/30"
        : "text-slate-300 hover:bg-slate-800 hover:text-white"
    }`;

  return (
    <>
      <div
        className={`fixed inset-x-0 top-[72px] bottom-0 z-30 bg-slate-950/70 transition-opacity md:hidden ${isOpen ? "visible opacity-100" : "invisible opacity-0"}`}
        onClick={onClose}
        aria-hidden={!isOpen}
      />

      <aside
        id="mobile-sidebar"
        className={[
          "z-40 min-h-[calc(100vh-80px)] rounded-r-2xl border-r border-slate-800 bg-slate-900 p-3 md:block",
          "fixed top-[72px] bottom-0 left-0 w-64 -translate-x-full transition-transform md:static md:w-auto md:translate-x-0 md:rounded-2xl md:border",
          isOpen ? "translate-x-0" : "",
        ].join(" ")}
      >
        <nav className="space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={navClassName}
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
