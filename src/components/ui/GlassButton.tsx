import type { AnchorHTMLAttributes, ButtonHTMLAttributes, PropsWithChildren } from "react";
import { cn } from "@/lib/utils";

type CommonProps = PropsWithChildren<{ className?: string; intensity?: "soft" | "bold" }>;
type AnchorProps = CommonProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
type ButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement> & { href?: never };
type GlassButtonProps = AnchorProps | ButtonProps;

export default function GlassButton(props: GlassButtonProps) {
  const className = cn(
    "inline-flex min-h-11 items-center justify-center border border-white/25 bg-white/15 px-5 py-3 text-sm backdrop-blur-md transition hover:bg-white/25",
    props.intensity === "bold" && "bg-white/25",
    props.className,
  );

  if ("href" in props) {
    const { href, children, className: _className, intensity: _intensity, ...anchorProps } = props as AnchorProps;
    return <a {...anchorProps} href={href} className={className}>{children}</a>;
  }

  const { children, type = "button", className: _className, intensity: _intensity, ...buttonProps } = props as ButtonProps;
  return <button {...buttonProps} type={type} className={className}>{children}</button>;
}
