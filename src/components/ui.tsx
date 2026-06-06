import { type ReactNode } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`glass-card p-5 ${className}`}>{children}</div>
  );
}

export function Badge({
  children,
  variant = "default",
  className = "",
}: {
  children: ReactNode;
  variant?: "default" | "success" | "warning" | "danger";
  className?: string;
}) {
  const colors = {
    default: "bg-card-border text-foreground",
    success: "bg-accent/20 text-accent",
    warning: "bg-primary/20 text-primary",
    danger: "bg-red-500/20 text-red-400",
  };
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function Button({
  children,
  className = "",
  variant = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
}) {
  const styles = {
    primary: "bg-primary hover:bg-primary-hover text-white",
    secondary: "border border-card-border hover:bg-card-border/40",
    danger: "bg-red-600 hover:bg-red-500 text-white",
  };
  return (
    <button
      className={`rounded-lg px-4 py-2 font-medium transition disabled:opacity-50 ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className="w-full rounded-lg border border-card-border bg-background px-3 py-2 text-foreground outline-none focus:border-primary"
      {...props}
    />
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <label className="mb-1 block text-sm text-muted">{children}</label>;
}

export function Alert({ message, type = "error" }: { message: string; type?: "error" | "success" }) {
  return (
    <p
      className={`rounded-lg p-3 text-sm ${
        type === "error" ? "bg-red-500/15 text-red-300" : "bg-accent/15 text-accent"
      }`}
    >
      {message}
    </p>
  );
}
