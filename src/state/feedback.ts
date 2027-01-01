/** Toasts and dialogs requested from anywhere; drawn by FeedbackHost in the app's own style. */
export type DialogAction = { label: string; variant?: 'filled' | 'outline' | 'danger'; onPress?: () => void };
export type Dialog = { title: string; message?: string; actions: DialogAction[] };
export type Toast = { id: number; message: string };

type Feedback = { dialogs: Dialog[]; toast: Toast | null };

let feedback: Feedback = { dialogs: [], toast: null };
let toastId = 0;
const listeners = new Set<() => void>();

function set(next: Feedback) {
  feedback = next;
  listeners.forEach((listener) => listener());
}

export const getFeedback = (): Feedback => feedback;

export function subscribeFeedback(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function showToast(message: string): void {
  toastId += 1;
  set({ ...feedback, toast: { id: toastId, message } });
}

export const hideToast = (): void => set({ ...feedback, toast: null });

export function showDialog(title: string, message?: string, actions: DialogAction[] = [{ label: 'ကောင်းပြီ' }]): void {
  set({ ...feedback, dialogs: [...feedback.dialogs, { title, message, actions }] });
}

export const closeDialog = (): void => set({ ...feedback, dialogs: feedback.dialogs.slice(1) });
