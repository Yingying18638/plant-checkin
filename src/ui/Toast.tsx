import { useEffect } from 'react';

type ToastProps = {
  message: string;
  onClose(): void;
};

const TOAST_DURATION_MS = 2200;

export function Toast({ message, onClose }: ToastProps) {
  useEffect(() => {
    const timer = window.setTimeout(onClose, TOAST_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [message, onClose]);

  return (
    <div className="toast" role="status">
      {message}
    </div>
  );
}
