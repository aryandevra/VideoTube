import { Bell, Check } from "lucide-react";
import { Link } from "react-router";
import { useToggleSubscriptionMutation } from "../../features/subscriptions/subscriptionApi";
import { InlineSpinner } from "./LoadingStates";

const SubscribeButton = ({
  channelId,
  isSubscribed,
  isAuthenticated,
  isOwnChannel = false,
  returnTo,
}) => {
  const [toggleSubscription, { isLoading, error }] =
    useToggleSubscriptionMutation();

  if (isOwnChannel) return null;

  const className = isSubscribed
    ? "inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
    : "inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-400";

  const handleToggle = async () => {
    try {
      await toggleSubscription(channelId).unwrap();
    } catch {
      // The mutation error is rendered beside the button.
    }
  };

  return (
    <div className="flex flex-col items-start gap-1">
      {isAuthenticated ? (
        <button
          type="button"
          onClick={handleToggle}
          disabled={isLoading}
          aria-busy={isLoading}
          aria-pressed={isSubscribed}
          className={`${className} disabled:cursor-not-allowed disabled:opacity-70`}
        >
          {isLoading ? (
            <InlineSpinner />
          ) : isSubscribed ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Bell className="h-4 w-4" aria-hidden="true" />
          )}
          {isLoading
            ? "Updating..."
            : isSubscribed
              ? "Subscribed"
              : "Subscribe"}
        </button>
      ) : (
        <Link to="/login" state={{ from: returnTo }} className={className}>
          <Bell className="h-4 w-4" aria-hidden="true" />
          Subscribe
        </Link>
      )}
      {error && (
        <p className="max-w-xs text-xs text-red-300" role="alert">
          {error.data?.message ||
            "Subscription could not be updated. Try again."}
        </p>
      )}
    </div>
  );
};

export default SubscribeButton;
