interface NotificationBannerProps {
  type: "success" | "error" | "info";
  message: string;
}

const variantMap: Record<NotificationBannerProps["type"], string> = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-700",
  error: "border-rose-200 bg-rose-50 text-rose-700",
  info: "border-sky-200 bg-sky-50 text-sky-700",
};

const NotificationBanner = ({ type, message }: NotificationBannerProps): JSX.Element => {
  return (
    <div className={`rounded-lg border px-4 py-3 text-sm font-medium ${variantMap[type]}`}>
      {message}
    </div>
  );
};

export default NotificationBanner;
