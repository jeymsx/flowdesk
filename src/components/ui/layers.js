// @ts-check
// Stacking order, lowest to highest. tailwind.config.js reads this file, so
// `z-modal` in a class and `LAYERS.modal` in an inline style are the same value.
// Use a named layer; never a raw z-index.
export const LAYERS = {
  raised: 10,          // in-flow overlap inside a card
  sticky: 20,          // sticky headers inside scroll areas
  sidebar: 30,         // desktop sidebar
  nav: 9800,           // phone bottom nav
  sheet: 9900,         // phone bottom sheet
  fullscreen: 9980,    // expanded calendar
  player: 9985,        // mini music player
  banner: 9989,        // offline / status banner
  popover: 9990,       // popovers, dropdowns and their click-away backdrops
  menu: 9992,          // menus opened from a popover
  modal: 9995,         // default Modal
  focus: 9998,         // fullscreen focus timer
  dialog: 9999,        // dialogs that must sit above everything: confirm, sign-up prompt, toasts
  picker: 10000,       // colour pickers opened from inside a dialog
  toast: 99999,        // app-level error toasts
};
