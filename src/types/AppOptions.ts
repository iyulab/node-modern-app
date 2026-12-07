import type { ToastAction, ToastPosition } from "@iyulab/components/dist/utilities/Toast.js";

// 알림 옵션
export interface NotificationOptions {
  title?: string;
  /** 표시 시간(ms) — 기본 4000, `actions` 가 있으면 8000. 0 이면 스스로 닫히지 않는다. */
  duration?: number;
  position?: ToastPosition;
  /** 메시지 아래의 단추(«실행 취소» · «열기») — 하나를 누르면 알림이 닫힌다. */
  actions?: ToastAction[];
}

// 대화상자 옵션
export interface DialogOptions {
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
}