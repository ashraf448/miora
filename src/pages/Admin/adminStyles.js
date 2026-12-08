export const cardClass = "rounded-[20px] border border-(--color-border) bg-(--color-surface) shadow-(--shadow-card)";

export const inputClass = (error) =>
  `w-full rounded-xl border bg-(--color-surface) px-3.5 py-3 text-sm outline-none transition placeholder:text-(--color-muted)/70 keyboard:border-(--color-primary) ${
    error ? "border-red-400" : "border-(--color-border)"
  }`;

export const buttonClass = {
  primary: "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-primary) px-5 py-2.5 text-sm font-bold text-white transition hover:bg-(--color-primary-dark) disabled:opacity-60",
  secondary: "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-(--color-border) bg-(--color-surface) px-5 py-2.5 text-sm font-bold text-(--color-ink) transition hover:bg-(--color-primary-soft)",
  danger: "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-60",
};
