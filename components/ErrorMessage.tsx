interface ErrorMessageProps {
  message: string;
  onRetry: () => void;
}

export default function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4" role="alert">
      <div className="text-red-500 text-xl mb-2">⚠️</div>
      <p className="text-red-600 dark:text-red-400 font-semibold mb-2">{message}</p>
      <button
        onClick={onRetry}
        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
        aria-label="Retry"
      >
        Retry
      </button>
    </div>
  );
}
