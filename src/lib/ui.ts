// Class strings shared by several catalog templates (former .bz-* rules of services.css).
export const wrap = "w-full max-w-bz mx-auto px-6 max-768:px-[18px]";

const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-md font-sans font-semibold leading-[1.25] cursor-pointer border text-center [transition:transform_0.15s_ease,background_0.2s_ease,border-color_0.2s_ease,color_0.2s_ease] active:translate-y-px";
const btnVariants = {
  primary: "bg-bz-accent text-bz-accent-text border-bz-accent hover:bg-bz-accent-strong hover:border-bz-accent-strong hover:text-bz-accent-text",
  ghost: "bg-transparent text-bz-text border-bz-border-strong hover:border-bz-accent hover:text-bz-accent",
  wa: "bg-transparent text-bz-wa border-bz-wa-border hover:bg-bz-wa-hover hover:border-bz-wa hover:text-bz-wa",
};
const btnSizes = {
  md: "py-[11px] px-[18px] text-[0.92rem]",
  sm: "py-2 px-3.5 text-[0.86rem]",
  toolbar: "h-11 py-[11px] px-4 whitespace-nowrap text-[0.88rem]",
};

export const btn = (variant: keyof typeof btnVariants, size: keyof typeof btnSizes = "md", extra = "") =>
  [btnBase, btnVariants[variant], btnSizes[size], extra].filter(Boolean).join(" ");

export const eyebrow = "inline-flex items-center gap-2 font-mono text-[0.78rem] tracking-[0.12em] uppercase text-bz-muted";
export const serif = "font-serif font-bold tracking-[-0.025em]";

export const skuList = "list-none m-0 p-0 border-t border-bz-border";
export const skuItem = "border-b border-bz-border";
export const skuRow =
  "group grid grid-cols-[88px_minmax(0,1fr)_auto_auto] items-center gap-x-5 gap-y-2.5 py-[15px] px-2.5 [transition:background_0.18s_ease,padding-left_0.18s_ease] hover:bg-bz-hover max-768:grid-cols-[76px_minmax(0,1fr)_auto] max-768:gap-x-3 max-768:gap-y-1.5 max-768:py-3.5 max-768:px-1.5 max-480:grid-cols-[minmax(0,1fr)] max-480:gap-1";
export const skuCode = "font-mono text-[0.85rem] text-bz-faint group-hover:text-bz-accent";
export const skuTitle = "text-[1rem] font-medium text-bz-text";
export const skuSla = "font-mono text-[0.8rem] text-bz-faint whitespace-nowrap max-768:hidden";
export const skuPrice = "font-mono text-[0.94rem] font-semibold text-bz-text whitespace-nowrap text-right max-480:text-left max-480:text-bz-accent";

export const bandHead =
  "flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-[18px] mb-7 border-b border-bz-border";
export const bandHeadAccent = bandHead.replace("border-bz-border", "border-bz-accent");
export const bandH2 = "m-0 font-serif font-bold text-[clamp(1.65rem,2.8vw,2.25rem)] leading-[1.15] tracking-[-0.025em]";
export const bandP = "m-0 text-bz-muted text-[0.96rem]";

export const rulesPanel =
  "grid grid-cols-3 border border-bz-border rounded-lg bg-bz-panel overflow-hidden max-992:grid-cols-1";
export const ruleCol =
  "py-[26px] px-6 border-r border-bz-border last:border-r-0 max-992:border-r-0 max-992:border-b max-992:last:border-b-0";
export const ruleH3 = "m-0 mb-2.5 font-serif font-semibold text-[1.22rem] leading-[1.28] tracking-[-0.015em]";
export const ruleP = "m-0 text-[0.93rem] text-bz-muted";

export const detailBlock = "mt-[38px]";
export const detailH2 = "m-0 mb-3.5 font-serif font-bold text-[clamp(1.35rem,2.2vw,1.7rem)] leading-[1.22] tracking-[-0.02em]";
export const plainList = "list-none m-0 p-0 border-t border-bz-border";
export const plainLi = "py-[13px] px-0.5 border-b border-bz-border text-[0.96rem]";

export const formField =
  "w-full bg-bz-elevated text-bz-text border border-bz-border-strong rounded-md font-sans text-[0.92rem] leading-[1.3] outline-none [transition:border-color_0.2s_ease,box-shadow_0.2s_ease] placeholder:text-bz-faint focus:border-bz-accent focus:shadow-[0_0_0_3px_rgba(111,255,99,0.14)] light:focus:shadow-[0_0_0_3px_rgba(20,122,11,0.14)]";
