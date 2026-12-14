import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useLoginUserMutation } from "../../features/users/userApi";
import { InlineSpinner } from "../../components/common/LoadingStates";

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loginUser, { isLoading, error }] = useLoginUserMutation();
  const [form, setForm] = useState({ usernameOrEmail: "", password: "" });

  const handleSubmit = async event => {
    event.preventDefault();
    try {
      await loginUser(form).unwrap();
      const destination = location.state?.from;
      const pathname = destination?.pathname;
      const redirectTo =
        pathname?.startsWith("/") && !pathname.startsWith("//")
          ? `${pathname}${destination.search || ""}${destination.hash || ""}`
          : "/";
      navigate(redirectTo, { replace: true });
    } catch {
      return;
    }
  };

  return (
    <div className="page-enter flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl shadow-slate-950/30">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-white">Welcome back</h1>
          <p className="mt-2 text-sm text-slate-400">
            Login to continue watching
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm text-slate-300">
            Username or email
            <input
              type="text"
              value={form.usernameOrEmail}
              onChange={event =>
                setForm({ ...form, usernameOrEmail: event.target.value })
              }
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none"
            />
          </label>

          <label className="block text-sm text-slate-300">
            Password
            <input
              type="password"
              value={form.password}
              onChange={event =>
                setForm({ ...form, password: event.target.value })
              }
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none"
            />
          </label>

          {error && (
            <p className="text-sm text-red-300" role="alert">
              {error.data?.message ||
                "Sign in failed. Check your details and try again."}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            aria-busy={isLoading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-2.5 font-medium text-white hover:bg-red-400 disabled:cursor-not-allowed disabled:bg-red-400/70"
          >
            {isLoading && <InlineSpinner />}
            {isLoading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          New to VideoTube?{" "}
          <Link to="/register" className="font-medium text-red-300">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
