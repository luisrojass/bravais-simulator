// import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

interface Props extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function GlassPanel({ children, className, ...props }: Props) {
  return (
    <div
      className={twMerge(
        "bg-white/70 backdrop-blur-xl border border-white/40 shadow-2xl rounded-3xl p-5",
        "transition-all duration-300",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
