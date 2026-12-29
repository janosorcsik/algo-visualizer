import { Button } from "./ui";

export default function ErrorNotice({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex min-h-96 flex-col items-center justify-center gap-4 text-center"
    >
      <p className="max-w-sm text-sm text-pretty text-foreground-secondary">
        {message}
      </p>
      <div className="flex gap-2">
        {onRetry && (
          <Button variant="primary" onClick={onRetry}>
            Try again
          </Button>
        )}
        <Button onClick={() => window.location.reload()}>Reload page</Button>
      </div>
    </div>
  );
}
