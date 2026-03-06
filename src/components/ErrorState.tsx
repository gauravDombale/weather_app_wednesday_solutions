interface ErrorStateProps {
  message: string;
}

export default function ErrorState({ message }: ErrorStateProps) {
  return (
    <div className="error-state">
      <span className="error-icon">⚠️</span>
      <p className="error-message">{message}</p>
    </div>
  );
}
