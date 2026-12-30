export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700";

const button = `inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;

export const primaryButton = `${button} bg-teal-800 text-white hover:bg-teal-900`;
export const secondaryButton = `${button} border border-slate-300 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50`;
export const dangerButton = `${button} bg-red-700 text-white hover:bg-red-800`;

export const field =
  "w-full rounded-lg border border-slate-400 bg-white px-3 py-2.5 text-base font-normal placeholder:text-slate-500 focus-visible:border-teal-700 focus-visible:outline-2 focus-visible:outline-teal-700 sm:text-sm";

export const fieldLabel = "flex flex-col gap-1.5 text-sm font-semibold";

export const textLink = `rounded-sm font-semibold text-teal-800 underline decoration-teal-800/30 underline-offset-4 hover:decoration-teal-800 ${focusRing}`;

export const card = "rounded-xl border border-slate-200 bg-white shadow-xs";

const notice = "rounded-lg border px-4 py-3 text-sm";
export const warningNotice = `${notice} border-amber-300 bg-amber-50 text-amber-950`;
export const successNotice = `${notice} border-green-300 bg-green-50 text-green-950`;
export const errorNotice = `${notice} border-red-300 bg-red-50 text-red-950`;
