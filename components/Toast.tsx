
import React, { useEffect, useState } from 'react';

interface ToastProps {
  message: string | null;
  type: 'success' | 'error' | null;
  onHide: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, type, onHide }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (message) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        // Allow fade-out animation to complete before clearing message
        setTimeout(onHide, 500);
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [message, onHide]);

  if (!message) return null;

  const bgColor = type === 'success' ? 'bg-green-600' : 'bg-red-600';

  return (
    <div
      className={`fixed bottom-5 right-5 p-4 rounded-lg shadow-lg text-white transition-all duration-500 ${bgColor} ${
        visible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full'
      }`}
    >
      {message}
    </div>
  );
};
