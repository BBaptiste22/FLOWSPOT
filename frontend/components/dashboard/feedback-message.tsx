type FeedbackMessageProps = {
  message: string;
  variant: "error" | "success";
  onDismiss: () => void;
};

/** Affiche un message d'erreur ou de confirmation que l'utilisateur peut fermer. */
export function FeedbackMessage({
  message,
  variant,
  onDismiss,
}: FeedbackMessageProps) {
  return (
    <div
      className={`alert-message ${variant === "error" ? "alert-error" : "alert-success"}`}
      role={variant === "error" ? "alert" : "status"}
    >
      {message}
      <button type="button" onClick={onDismiss} aria-label="Fermer le message">
        ×
      </button>
    </div>
  );
}
