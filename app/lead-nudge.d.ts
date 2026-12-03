// Типы общего модуля public/lead-nudge.js (всплывающая заявка).
export {};

declare global {
  interface Window {
    LeadNudge?: {
      init: (options: {
        open: () => void;
        goal?: (name: string) => void;
        busy?: () => boolean;
        skip?: RegExp;
        delay?: number;
        everyDays?: number;
        scrollShare?: number;
      }) => void;
      markLead: () => void;
    };
  }
}
