// Helpers and constants shared by the MobileCalendarView pieces.
import { useUIStore } from '../../../store/uiStore';

export const pushError = (message: string) => useUIStore.getState().pushError(message);
// Touch-first swatches: press feedback only (no sticky hover scale).
export const SWATCH_PRESS = 'transition-transform duration-150 ease-out active:scale-[0.97] motion-reduce:transform-none';
