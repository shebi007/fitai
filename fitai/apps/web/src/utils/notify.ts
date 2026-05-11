import { notification } from "antd";

export function showErrorNotification(title: string, description: string): void {
  notification.error({
    message: title,
    description,
    placement: "topRight",
    duration: 4,
  });
}

export function showSuccessNotification(title: string, description: string): void {
  notification.success({
    message: title,
    description,
    placement: "topRight",
    duration: 3,
  });
}
