import { useNotification } from "../contexts/NotificationContext";

function Notification() {
  const { notification } = useNotification();

  return (
    <>
      {notification.map((data, idx) =>
        data.type === "singleTime" ? (
          <div
            key={idx}
            className="fixed top-20 right-4 z-50 w-[calc(100%-2rem)] max-w-sm rounded-xl bg-white shadow-xl overflow-hidden animate-slideInOut"
          >
            <p className="text-center font-medium text-slate-900 px-4 py-3">
              {data.message}
            </p>
            <div className="h-1.5 w-full bg-slate-100">
              <div
                className={`h-full ${
                  data.status === 200||data.status===201 ? "bg-green-500" : "bg-red-500"
                } animate-shrinkBar`}
              />
            </div>
          </div>
        ) : null
      )}
    </>
  );
}

export default Notification;
