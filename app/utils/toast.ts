
import Toastify from 'toastify-js';
import 'toastify-js/src/toastify.css';

interface ToastOptions {
  duration?: number;
  gravity?: 'top' | 'bottom';
  position?: 'left' | 'center' | 'right';
  onClick?: () => void;
}

const defaultOptions: ToastOptions = {
  duration: 5000,
  gravity: 'top',
  position: 'right',
  onClick: function() {
    // Close toast when clicked
  }
};

export function showSuccessToast(message: string, options: ToastOptions = {}) {
  const config = { ...defaultOptions, ...options };
  
  Toastify({
    text: message,
    duration: config.duration,
    gravity: config.gravity,
    position: config.position,
    style: {
      background: "linear-gradient(to right, #10B981, #059669)",
      borderRadius: "8px",
      fontSize: "16px",
      fontWeight: "500"
    },
    onClick: config.onClick
  }).showToast();
}

export function showErrorToast(message: string, options: ToastOptions = {}) {
  const config = { ...defaultOptions, ...options };
  
  Toastify({
    text: message,
    duration: config.duration,
    gravity: config.gravity,
    position: config.position,
    style: {
      background: "linear-gradient(to right, #EF4444, #DC2626)",
      borderRadius: "8px",
      fontSize: "16px",
      fontWeight: "500"
    },
    onClick: config.onClick
  }).showToast();
}

export function showInfoToast(message: string, options: ToastOptions = {}) {
  const config = { ...defaultOptions, ...options };
  
  Toastify({
    text: message,
    duration: config.duration || 3000, // Info toasts are typically shorter
    gravity: config.gravity,
    position: config.position,
    style: {
      background: "linear-gradient(to right, #3B82F6, #2563EB)",
      borderRadius: "8px",
      fontSize: "16px",
      fontWeight: "500"
    },
    onClick: config.onClick
  }).showToast();
}

export function showWarningToast(message: string, options: ToastOptions = {}) {
  const config = { ...defaultOptions, ...options };
  
  Toastify({
    text: message,
    duration: config.duration,
    gravity: config.gravity,
    position: config.position,
    style: {
      background: "linear-gradient(to right, #F59E0B, #D97706)",
      borderRadius: "8px",
      fontSize: "16px",
      fontWeight: "500"
    },
    onClick: config.onClick
  }).showToast();
}
