import { useSelector } from "react-redux";
import { useEffect, useRef, useState } from "react";
import { ImagePlus, Upload, X } from "lucide-react";
import { selectCurrentUser } from "../../features/auth/authSelectors";
import {
  useChangeAvatarMutation,
  useChangeCoverImageMutation,
  useChangePasswordMutation,
  useUpdateAccountDetailsMutation,
} from "../../features/users/userApi";
import { InlineSpinner } from "../../components/common/LoadingStates";

const ProfileImageUploader = ({
  title,
  description,
  fieldName,
  imageKey,
  currentImage,
  onUpload,
  variant,
  isUploading,
}) => {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!preview.startsWith("blob:")) {
      return undefined;
    }

    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const handleFileChange = event => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) {
      return;
    }

    if (!selectedFile.type.startsWith("image/")) {
      setFile(null);
      setPreview("");
      setFeedback({ type: "error", message: "Choose a valid image file." });
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setFeedback(null);
  };

  const handleSubmit = async () => {
    if (!file) {
      return;
    }

    const formData = new FormData();
    formData.append(fieldName, file);
    setFeedback(null);

    try {
      const updatedUser = await onUpload(formData).unwrap();
      setFile(null);
      setPreview(updatedUser[imageKey]?.secureUrl || "");
      setFeedback({
        type: "success",
        message: `${title} updated successfully.`,
      });
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error?.data?.message || `${title} could not be updated. Try again.`,
      });
    }
  };

  const isAvatar = variant === "avatar";
  const imagePreview = preview || currentImage;

  return (
    <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <div>
        <h2 className="text-xl font-semibold text-white">{title}</h2>
        <p className="mt-1 text-sm text-slate-400">{description}</p>
      </div>

      <div
        className={
          isAvatar
            ? "flex min-h-36 items-center gap-5 rounded-xl border border-slate-800 bg-slate-950 p-4"
            : "relative flex h-40 items-center justify-center overflow-hidden rounded-xl border border-slate-800 bg-slate-950"
        }
      >
        {imagePreview ? (
          <img
            src={imagePreview}
            alt={`${title} preview`}
            className={
              isAvatar
                ? "h-24 w-24 rounded-full border border-slate-700 object-cover"
                : "absolute inset-0 h-full w-full object-cover"
            }
          />
        ) : (
          <div
            className={`flex items-center justify-center rounded-full bg-slate-800 text-slate-400 ${
              isAvatar ? "h-24 w-24" : "h-16 w-16"
            }`}
            aria-hidden="true"
          >
            <ImagePlus className="h-7 w-7" />
          </div>
        )}
        {!isAvatar && imagePreview && (
          <div
            className="absolute inset-0 bg-slate-950/25"
            aria-hidden="true"
          />
        )}
        {isAvatar && (
          <p className="text-sm text-slate-400">
            {file ? file.name : "Your profile picture"}
          </p>
        )}
        {!isAvatar && file && (
          <p className="absolute bottom-3 left-3 max-w-[80%] truncate rounded-lg bg-slate-950/80 px-3 py-1 text-sm text-white">
            {file.name}
          </p>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="sr-only"
        aria-label={`Choose ${title.toLowerCase()} image`}
      />
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2 font-medium text-slate-100 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          <ImagePlus className="h-4 w-4" aria-hidden="true" />
          Choose image
        </button>
        {file && (
          <>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isUploading}
              aria-busy={isUploading}
              className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 font-medium text-white transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isUploading ? (
                <InlineSpinner />
              ) : (
                <Upload className="h-4 w-4" aria-hidden="true" />
              )}
              {isUploading ? "Uploading..." : "Save image"}
            </button>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setPreview("");
                setFeedback(null);
                if (inputRef.current) {
                  inputRef.current.value = "";
                }
              }}
              disabled={isUploading}
              className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Cancel
            </button>
          </>
        )}
      </div>
      {feedback && (
        <p
          className={
            feedback.type === "error"
              ? "text-sm text-red-300"
              : "text-sm text-emerald-300"
          }
          role={feedback.type === "error" ? "alert" : "status"}
        >
          {feedback.message}
        </p>
      )}
    </section>
  );
};

const SettingsPage = () => {
  const user = useSelector(selectCurrentUser);
  const [updateAccountDetails, { isLoading: isSavingProfile }] =
    useUpdateAccountDetailsMutation();
  const [changePassword, { isLoading: isChangingPassword }] =
    useChangePasswordMutation();
  const [changeAvatar, avatarUploadState] = useChangeAvatarMutation();
  const [changeCoverImage, coverImageUploadState] =
    useChangeCoverImageMutation();
  const [profileFeedback, setProfileFeedback] = useState(null);
  const [passwordFeedback, setPasswordFeedback] = useState(null);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    description: user?.description || "",
  });
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  const handleProfileSubmit = async event => {
    event.preventDefault();
    setProfileFeedback(null);
    try {
      await updateAccountDetails({
        name: profileForm.name,
        email: profileForm.email,
        description: profileForm.description,
      }).unwrap();
      setProfileFeedback({
        type: "success",
        message: "Profile updated successfully.",
      });
    } catch (error) {
      setProfileFeedback({
        type: "error",
        message:
          error.data?.message || "Profile could not be updated. Try again.",
      });
    }
  };

  const handlePasswordSubmit = async event => {
    event.preventDefault();
    setPasswordFeedback(null);
    try {
      await changePassword(passwordForm).unwrap();
      setPasswordForm({
        oldPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      });
      setPasswordFeedback({
        type: "success",
        message: "Password updated successfully.",
      });
    } catch (error) {
      setPasswordFeedback({
        type: "error",
        message:
          error.data?.message ||
          "Password could not be updated. Check your entries and try again.",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h1 className="text-2xl font-bold text-white">Settings</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ProfileImageUploader
          title="Profile picture"
          description="Choose a new avatar for your channel and account."
          fieldName="avatar"
          imageKey="avatar"
          currentImage={user?.avatar?.secureUrl}
          onUpload={changeAvatar}
          variant="avatar"
          isUploading={avatarUploadState.isLoading}
        />
        <ProfileImageUploader
          title="Channel background"
          description="Upload a banner image to personalize your channel."
          fieldName="coverImage"
          imageKey="coverImage"
          currentImage={user?.coverImage?.secureUrl}
          onUpload={changeCoverImage}
          variant="cover"
          isUploading={coverImageUploadState.isLoading}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleProfileSubmit}
          className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5"
        >
          <h2 className="text-xl font-semibold text-white">Profile</h2>
          <label className="block text-sm text-slate-300">
            Name
            <input
              value={profileForm.name}
              onChange={event =>
                setProfileForm({ ...profileForm, name: event.target.value })
              }
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none"
            />
          </label>
          <label className="block text-sm text-slate-300">
            Email
            <input
              type="email"
              value={profileForm.email}
              onChange={event =>
                setProfileForm({ ...profileForm, email: event.target.value })
              }
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none"
            />
          </label>
          <label className="block text-sm text-slate-300">
            Channel description
            <textarea
              value={profileForm.description}
              onChange={event =>
                setProfileForm({
                  ...profileForm,
                  description: event.target.value,
                })
              }
              maxLength={500}
              rows={4}
              className="mt-2 w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none"
              placeholder="Tell viewers about your channel"
            />
            <span className="mt-1 block text-xs text-slate-500">
              {profileForm.description.length}/500
            </span>
          </label>
          {profileFeedback && (
            <p
              className={
                profileFeedback.type === "error"
                  ? "text-sm text-red-300"
                  : "text-sm text-emerald-300"
              }
              role={profileFeedback.type === "error" ? "alert" : "status"}
            >
              {profileFeedback.message}
            </p>
          )}
          <button
            type="submit"
            disabled={isSavingProfile}
            aria-busy={isSavingProfile}
            className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 font-medium text-white hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSavingProfile && <InlineSpinner />}
            {isSavingProfile ? "Saving..." : "Save profile"}
          </button>
        </form>

        <form
          onSubmit={handlePasswordSubmit}
          className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5"
        >
          <h2 className="text-xl font-semibold text-white">Security</h2>
          <label className="block text-sm text-slate-300">
            Current password
            <input
              type="password"
              value={passwordForm.oldPassword}
              onChange={event =>
                setPasswordForm({
                  ...passwordForm,
                  oldPassword: event.target.value,
                })
              }
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none"
            />
          </label>
          <label className="block text-sm text-slate-300">
            New password
            <input
              type="password"
              value={passwordForm.newPassword}
              onChange={event =>
                setPasswordForm({
                  ...passwordForm,
                  newPassword: event.target.value,
                })
              }
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none"
            />
          </label>
          <label className="block text-sm text-slate-300">
            Confirm new password
            <input
              type="password"
              value={passwordForm.confirmNewPassword}
              onChange={event =>
                setPasswordForm({
                  ...passwordForm,
                  confirmNewPassword: event.target.value,
                })
              }
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none"
            />
          </label>
          {passwordFeedback && (
            <p
              className={
                passwordFeedback.type === "error"
                  ? "text-sm text-red-300"
                  : "text-sm text-emerald-300"
              }
              role={passwordFeedback.type === "error" ? "alert" : "status"}
            >
              {passwordFeedback.message}
            </p>
          )}
          <button
            type="submit"
            disabled={isChangingPassword}
            aria-busy={isChangingPassword}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-700 px-4 py-2 font-medium text-white hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isChangingPassword && <InlineSpinner />}
            {isChangingPassword ? "Updating..." : "Update password"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SettingsPage;
