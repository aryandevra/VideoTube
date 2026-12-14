import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import {
  useCheckUsernameQuery,
  useRegisterUserMutation,
} from "../../features/users/userApi";
import { InlineSpinner } from "../../components/common/LoadingStates";

const RegisterPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [registerUser, { isLoading, error }] = useRegisterUserMutation();
  const avatarInputRef = useRef(null);
  const coverImageInputRef = useRef(null);
  const successTimerRef = useRef(null);
  const usernameDebounceTimerRef = useRef(null);
  const [debouncedUsername, setDebouncedUsername] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [coverImageFile, setCoverImageFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [coverImagePreview, setCoverImagePreview] = useState("");
  const [imageFeedback, setImageFeedback] = useState(null);
  const [successFeedback, setSuccessFeedback] = useState("");
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    description: "",
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    return () => {
      if (avatarPreview.startsWith("blob:")) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  useEffect(() => {
    return () => {
      if (coverImagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(coverImagePreview);
      }
    };
  }, [coverImagePreview]);

  useEffect(() => {
    return () => {
      if (successTimerRef.current) {
        clearTimeout(successTimerRef.current);
      }
      if (usernameDebounceTimerRef.current) {
        clearTimeout(usernameDebounceTimerRef.current);
      }
    };
  }, []);

  const normalizedUsername = form.username.trim().toLowerCase();
  const isUsernameFormatValid =
    normalizedUsername.length >= 3 &&
    normalizedUsername.length <= 20 &&
    /^[a-z][a-z0-9._]*$/.test(normalizedUsername);
  const {
    data: usernameAvailability,
    isFetching: isCheckingUsername,
    error: usernameCheckError,
  } = useCheckUsernameQuery(debouncedUsername, {
    skip: !isUsernameFormatValid || debouncedUsername !== normalizedUsername,
  });
  const hasCurrentUsernameResult =
    Boolean(normalizedUsername) &&
    debouncedUsername === normalizedUsername &&
    Boolean(usernameAvailability);
  const isUsernameTaken =
    hasCurrentUsernameResult && usernameAvailability.available === false;
  const isUsernameAvailable =
    hasCurrentUsernameResult && usernameAvailability.available === true;

  const handleUsernameChange = event => {
    const username = event.target.value;
    setForm(previous => ({ ...previous, username }));
    setDebouncedUsername("");

    if (usernameDebounceTimerRef.current) {
      clearTimeout(usernameDebounceTimerRef.current);
    }

    usernameDebounceTimerRef.current = setTimeout(() => {
      setDebouncedUsername(username.trim().toLowerCase());
    }, 500);
  };

  const handleImageChange = (event, fieldName) => {
    const file = event.target.files?.[0] || null;
    setImageFeedback(null);

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setImageFeedback({
        type: "error",
        message: `Choose a valid image for ${fieldName === "avatar" ? "your avatar" : "the cover image"}.`,
      });
      event.target.value = "";
      return;
    }

    const preview = URL.createObjectURL(file);
    if (fieldName === "avatar") {
      setAvatarFile(file);
      setAvatarPreview(preview);
    } else {
      setCoverImageFile(file);
      setCoverImagePreview(preview);
    }
  };

  const handleRemoveImage = fieldName => {
    setImageFeedback(null);
    if (fieldName === "avatar") {
      setAvatarFile(null);
      setAvatarPreview("");
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    } else {
      setCoverImageFile(null);
      setCoverImagePreview("");
      if (coverImageInputRef.current) coverImageInputRef.current.value = "";
    }
  };

  const handleSubmit = async event => {
    event.preventDefault();
    setImageFeedback(null);
    setSuccessFeedback("");

    if (!isUsernameFormatValid) {
      setImageFeedback({
        type: "error",
        message: "Enter a valid username before creating your account.",
      });
      return;
    }

    if (isUsernameTaken) {
      setImageFeedback({
        type: "error",
        message: "That username is already taken.",
      });
      return;
    }

    if (isCheckingUsername || debouncedUsername !== normalizedUsername) {
      setImageFeedback({
        type: "error",
        message: "Please wait while the username is checked.",
      });
      return;
    }

    if (form.password !== form.confirmPassword) {
      setImageFeedback({
        type: "error",
        message: "Passwords do not match.",
      });
      return;
    }

    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value) {
        payload.append(key, value);
      }
    });
    if (avatarFile) payload.append("avatar", avatarFile);
    if (coverImageFile) payload.append("coverImage", coverImageFile);

    try {
      await registerUser(payload).unwrap();
      setSuccessFeedback("Account created successfully.");
      const destination = location.state?.from;
      const pathname = destination?.pathname;
      const redirectTo =
        pathname?.startsWith("/") && !pathname.startsWith("//")
          ? `${pathname}${destination.search || ""}${destination.hash || ""}`
          : "/";
      successTimerRef.current = setTimeout(() => {
        navigate(redirectTo, { replace: true });
      }, 500);
    } catch {
      return;
    }
  };

  return (
    <div className="page-enter flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl shadow-slate-950/30">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-white">Create account</h1>
          <p className="mt-2 text-sm text-slate-400">
            Join the VideoTube community
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block text-sm text-slate-300">
              Full name
              <input
                type="text"
                value={form.name}
                onChange={event =>
                  setForm({ ...form, name: event.target.value })
                }
                required
                minLength={3}
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none"
              />
            </label>

            <label className="block text-sm text-slate-300">
              Username
              <input
                type="text"
                value={form.username}
                onChange={handleUsernameChange}
                required
                minLength={3}
                maxLength={20}
                pattern="[A-Za-z][A-Za-z0-9._]*"
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none"
              />
              {form.username && !isUsernameFormatValid ? (
                <p className="mt-1 text-xs text-red-300" role="alert">
                  Username must start with a letter and contain only letters,
                  numbers, periods, or underscores.
                </p>
              ) : isCheckingUsername &&
                debouncedUsername === normalizedUsername ? (
                <p className="mt-1 text-xs text-slate-400" role="status">
                  Checking username...
                </p>
              ) : isUsernameTaken ? (
                <p className="mt-1 text-xs text-red-300" role="alert">
                  This username is already taken.
                </p>
              ) : isUsernameAvailable ? (
                <p className="mt-1 text-xs text-emerald-300" role="status">
                  Username is available.
                </p>
              ) : debouncedUsername !== normalizedUsername &&
                isUsernameFormatValid ? (
                <p className="mt-1 text-xs text-slate-400" role="status">
                  Checking username...
                </p>
              ) : usernameCheckError ? (
                <p className="mt-1 text-xs text-red-300" role="alert">
                  Username availability could not be checked.
                </p>
              ) : null}
            </label>
          </div>

          <label className="block text-sm text-slate-300">
            Email
            <input
              type="email"
              value={form.email}
              onChange={event =>
                setForm({ ...form, email: event.target.value })
              }
              required
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none"
            />
          </label>

          <label className="block text-sm text-slate-300">
            Channel description (optional)
            <textarea
              value={form.description}
              onChange={event =>
                setForm({ ...form, description: event.target.value })
              }
              maxLength={500}
              rows={3}
              className="mt-2 w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none"
              placeholder="Tell viewers about your channel"
            />
            <span className="mt-1 block text-xs text-slate-500">
              {form.description.length}/500
            </span>
          </label>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block text-sm text-slate-300">
              Password
              <input
                type="password"
                value={form.password}
                onChange={event =>
                  setForm({ ...form, password: event.target.value })
                }
                minLength={6}
                required
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none"
              />
            </label>

            <label className="block text-sm text-slate-300">
              Confirm password
              <input
                type="password"
                value={form.confirmPassword}
                onChange={event =>
                  setForm({ ...form, confirmPassword: event.target.value })
                }
                minLength={6}
                required
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none"
              />
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-3">
              <span className="block text-sm text-slate-300">
                Avatar (optional)
              </span>
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Avatar preview"
                  className="h-24 w-24 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full border border-dashed border-slate-700 text-xs text-slate-500">
                  No avatar
                </div>
              )}
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                disabled={isLoading}
                onChange={event => handleImageChange(event, "avatar")}
                className="block w-full text-xs text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-800 file:px-3 file:py-2 file:text-slate-200"
              />
              {avatarFile && (
                <button
                  type="button"
                  onClick={() => handleRemoveImage("avatar")}
                  disabled={isLoading}
                  className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-60"
                >
                  Remove avatar
                </button>
              )}
            </div>

            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-3">
              <span className="block text-sm text-slate-300">
                Cover image (optional)
              </span>
              {coverImagePreview ? (
                <img
                  src={coverImagePreview}
                  alt="Cover image preview"
                  className="h-24 w-full rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-24 w-full items-center justify-center rounded-lg border border-dashed border-slate-700 text-xs text-slate-500">
                  No cover image
                </div>
              )}
              <input
                ref={coverImageInputRef}
                type="file"
                accept="image/*"
                disabled={isLoading}
                onChange={event => handleImageChange(event, "coverImage")}
                className="block w-full text-xs text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-800 file:px-3 file:py-2 file:text-slate-200"
              />
              {coverImageFile && (
                <button
                  type="button"
                  onClick={() => handleRemoveImage("coverImage")}
                  disabled={isLoading}
                  className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-60"
                >
                  Remove cover image
                </button>
              )}
            </div>
          </div>

          {imageFeedback && (
            <p className="text-sm text-red-300" role="alert">
              {imageFeedback.message}
            </p>
          )}

          {error && (
            <p className="text-sm text-red-300" role="alert">
              {error.data?.message ||
                "Account creation failed. Check your details and try again."}
            </p>
          )}

          {successFeedback && (
            <p className="text-sm text-emerald-300" role="status">
              {successFeedback}
            </p>
          )}

          <button
            type="submit"
            disabled={
              isLoading ||
              isUsernameTaken ||
              isCheckingUsername ||
              debouncedUsername !== normalizedUsername ||
              !isUsernameFormatValid
            }
            aria-busy={isLoading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-2.5 font-medium text-white hover:bg-red-400 disabled:cursor-not-allowed disabled:bg-red-400/70"
          >
            {isLoading && <InlineSpinner />}
            {isLoading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-red-300">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
