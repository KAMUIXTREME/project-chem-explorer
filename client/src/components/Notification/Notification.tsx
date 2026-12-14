import { useEffect } from 'react';
import type { NotificationData } from '../../types/api';
import { NOTIFICATION_DURATION_MS } from '../../utils/apiConstants';

interface NotificationProps {
  notification: NotificationData | null;
  onClose: () => void;
}

// Aviso breve tras cada acción (guardar, quitar, iniciar o cerrar sesión).
function Notification({ notification, onClose }: NotificationProps) {
  useEffect(() => {
    if (!notification) {
      return undefined;
    }

    const timeoutId = setTimeout(onClose, NOTIFICATION_DURATION_MS);
    return () => clearTimeout(timeoutId);
  }, [notification, onClose]);

  return (
    <div className="notification-area" aria-live="polite">
      {notification && (
        <div
          className={'notification notification_type_' + notification.type}
          role={notification.type === 'error' ? 'alert' : 'status'}
        >
          <p className="notification__text">{notification.text}</p>
          <button
            className="notification__close"
            type="button"
            aria-label="Cerrar aviso"
            onClick={onClose}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

export default Notification;
