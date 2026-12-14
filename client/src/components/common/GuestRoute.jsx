import { Navigate, Outlet, useLocation } from "react-router";
import { useSelector } from "react-redux";
import { selectIsAuthenticated } from "../../features/auth/authSelectors";

const getSafeDestination = location => {
  const destination = location.state?.from;
  const pathname = destination?.pathname;

  if (!pathname?.startsWith("/") || pathname.startsWith("//")) {
    return "/";
  }

  if (pathname === "/login" || pathname === "/register") {
    return "/";
  }

  return `${pathname}${destination.search || ""}${destination.hash || ""}`;
};

const GuestRoute = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const location = useLocation();

  if (isAuthenticated) {
    return <Navigate to={getSafeDestination(location)} replace />;
  }

  return <Outlet />;
};

export default GuestRoute;
