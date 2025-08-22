import { createContext, useContext } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export const NotificationsContext = createContext();

export const NotificationsProvider = ({ children, theme = 'light' }) => {
  const createNotification = (type, message, title = '') => {
    const toastTheme = theme === 'dark' ? 'dark' : 'light';
    switch (type) {
      case 'info':
        toast.info(message, { theme: toastTheme });
        break;
      case 'success':
        toast.success(message, {
            position: "top-center",
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: false,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
            theme: toastTheme
        });
        break;
      case 'warning':
        toast.warning(message, { theme: toastTheme });
        break;
      case 'error':
        toast.error(message, {
            position: "top-center",
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: false,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
            theme: toastTheme
        });
        break;
      default:
        toast(message, { theme: toastTheme });
        break;
    }
  };

  return (
    <NotificationsContext.Provider value={{ createNotification }}>
      <ToastContainer theme={theme === 'dark' ? 'dark' : 'light'} />
      {children}
    </NotificationsContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationsContext);