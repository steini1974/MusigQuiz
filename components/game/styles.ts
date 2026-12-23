/** Der Hauptknopf unter jeder Frage. */
export const actionClass =
  "flex min-h-16 w-full items-center justify-center short:min-h-12 wrap-anywhere bg-ink px-4 py-1 text-center font-display text-[1.35rem] leading-tight font-black text-paper disabled:text-blush tablet:min-h-22 tablet:text-3xl wide:short:text-xl";

export const secondaryActionClass =
  "flex min-h-14 w-full items-center justify-center short:min-h-11 bg-paper px-4 py-1 text-center text-lg leading-tight font-bold tablet:min-h-18 tablet:text-2xl wide:short:text-base";

export const gameScreenClass =
  "screen gap-3 short:gap-2 short:py-2 tablet:gap-5 wide:grid wide:grid-cols-2 wide:grid-rows-[auto_1fr]";

/** Die dunkle Fläche mit der Frage. */
export const panelClass =
  "flex min-h-48 grow flex-col justify-between gap-3 overflow-hidden wrap-anywhere bg-ink p-5 short:min-h-36 short:gap-1.5 short:p-3 tablet:min-h-72 tablet:p-8 wide:min-h-0 text-paper";

export const panelHeadingClass =
  "font-display text-2xl short:text-xl tablet:text-4xl leading-tight font-extrabold text-blush [font-stretch:75%]";

export const linkButtonClass = "min-h-11 font-bold underline underline-offset-4";

/** Titel und Interpret neben dem Player. Im Querformat auf dem Handy in einer Zeile. */
export const compactTitleClass =
  "wide:short:flex wide:short:flex-wrap wide:short:items-baseline wide:short:gap-x-3";
