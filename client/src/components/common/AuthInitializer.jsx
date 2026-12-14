import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Outlet } from "react-router";
import { selectAuthInitializationStatus } from "../../features/auth/authSelectors";
import {
  setAuthInitializationFailed,
  setAuthInitializationPending,
  setCredentials,
  setUnauthenticated,
} from "../../features/auth/authSlice";
import { useGetMeQuery } from "../../features/users/userApi";
import { FullPageLoader } from "./LoadingStates";

const AuthInitializer = () => {
  const dispatch = useDispatch();
  const initializationStatus = useSelector(selectAuthInitializationStatus);
  const { data: user, error, refetch } = useGetMeQuery();

  useEffect(() => {
    if (error?.status === 401) {
      dispatch(setUnauthenticated());
    } else if (user) {
      dispatch(
        setCredentials({
          user,
          accessToken: localStorage.getItem("accessToken"),
        })
      );
    } else if (error) {
      dispatch(setAuthInitializationFailed());
    }
  }, [dispatch, error, user]);

  if (initializationStatus === "pending") {
    return <FullPageLoader label="Checking your session..." />;
  }

  if (initializationStatus === "failed") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-950 px-4 text-center text-slate-200">
        <p>
          We couldn&apos;t verify your session. Check your connection and try
          again.
        </p>
        <button
          type="button"
          onClick={() => {
            dispatch(setAuthInitializationPending());
            refetch();
          }}
          className="rounded-xl bg-red-500 px-4 py-2 font-medium text-white hover:bg-red-400"
        >
          Retry
        </button>
      </main>
    );
  }

  return <Outlet />;
};

export default AuthInitializer;
