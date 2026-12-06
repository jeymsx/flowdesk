// Helpers shared by the CalendarWidget pieces (day popover, fullscreen view).
import { useUIStore } from '../../store/uiStore';

export const pushError = (message: string) => useUIStore.getState().pushError(message);
