export default function ErrorNotice({ message, onRetry = undefined }) {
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
          <button
            type="button"
            onClick={onRetry}
            className="rounded-lg bg-sys-blue px-4 py-2 text-sm font-semibold text-foreground-inverted transition-colors duration-150 hover:bg-sys-blue/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sys-blue"
          >
            Try again
          </button>
        )}
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-lg bg-fill px-4 py-2 text-sm text-foreground-secondary inset-ring inset-ring-separator transition-[color,background-color] duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sys-blue"
        >
          Reload page
        </button>
      </div>
    </div>
  );
}
