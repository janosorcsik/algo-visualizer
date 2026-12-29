import { cn } from "../lib/cn.js";
import Icon from "./Icon.jsx";

// Every control is 44px tall: one hit target, one rhythm. Variants say how
// important the action is, never what color it is.
const BUTTON = {
  base: "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition-colors disabled:opacity-35",
  primary: "bg-accent text-foreground-inverted not-disabled:hover:bg-accent/85",
  secondary:
    "bg-fill text-foreground inset-ring inset-ring-separator not-disabled:hover:bg-fill-strong",
  plain:
    "font-normal text-foreground-secondary not-disabled:hover:bg-fill not-disabled:hover:text-foreground",
};

export function Button({
  variant = "secondary",
  className = undefined,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={cn(BUTTON.base, BUTTON[variant], className)}
      {...props}
    />
  );
}

export function IconButton({ icon, label, className = undefined, ...props }) {
  return (
    <Button
      variant="plain"
      aria-label={label}
      title={label}
      className={cn("w-11 px-0", className)}
      {...props}
    >
      <Icon name={icon} size={20} />
    </Button>
  );
}

export function Kbd({ className = undefined, ...props }) {
  return (
    <kbd
      className={cn(
        "rounded-sm px-1.5 font-sans text-xs text-foreground-subtle inset-ring inset-ring-separator",
        className,
      )}
      {...props}
    />
  );
}

// A full-width band ruled top and bottom. On small screens it bleeds to the
// screen edge (out of the page gutter); from lg it sits inside the column.
export function Band({ as: Tag = "div", className = undefined, ...props }) {
  return (
    <Tag
      className={cn(
        "-mx-(--gutter) border-y border-separator lg:mx-0",
        className,
      )}
      {...props}
    />
  );
}

// Content inside a Band that should line up with text outside it.
export const GUTTER = "px-(--gutter) lg:px-0";

export function SectionHeading({ className = undefined, ...props }) {
  return (
    <h2
      className={cn("mb-3 text-base font-semibold text-foreground", className)}
      {...props}
    />
  );
}
