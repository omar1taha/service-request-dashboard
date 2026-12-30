import { card, secondaryButton } from "@/components/styles";

export function Message({
  role,
  text,
  action,
  disabled,
  onAction,
}: {
  role: "alert" | "status";
  text: string;
  action: string;
  disabled?: boolean;
  onAction: () => void;
}) {
  return (
    <div
      role={role}
      className={`${card} flex flex-wrap items-center justify-between gap-3 px-5 py-4`}
    >
      <p>{text}</p>
      <button
        type="button"
        onClick={onAction}
        disabled={disabled}
        className={secondaryButton}
      >
        {action}
      </button>
    </div>
  );
}

export function LoadError({
  subject,
  hasData,
  isFetching,
  onRetry,
}: {
  subject: string;
  hasData: boolean;
  isFetching: boolean;
  onRetry: () => void;
}) {
  return (
    <Message
      role="alert"
      text={
        hasData
          ? `Could not refresh ${subject}. You may be seeing older data.`
          : `Could not load ${subject}.`
      }
      action={isFetching ? "Retrying…" : "Try again"}
      disabled={isFetching}
      onAction={onRetry}
    />
  );
}
