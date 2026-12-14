import { useState } from "react";
import { Outlet } from "react-router";
import { useLocation } from "react-router";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { PageTransition } from "../common/LoadingStates";

const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Header
        isMenuOpen={isSidebarOpen}
        onMenuToggle={() => setIsSidebarOpen(open => !open)}
      />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 pt-6 pb-8 md:grid-cols-[220px_minmax(0,1fr)]">
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
        <main className="min-w-0">
          <PageTransition pageKey={location.pathname}>
            <Outlet />
          </PageTransition>
        </main>
      </div>
    </div>
  );
};

export default Layout;
