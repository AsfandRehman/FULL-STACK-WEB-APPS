import React from "react";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "destructive" | "ghost";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  loading?: boolean;
};

export const buttonVariants = (
  variant: ButtonProps["variant"] = "primary",
  size: ButtonProps["size"] = "md",
  fullWidth = false
) => {
  const base =
    "inline-flex items-center justify-center rounded-md font-medium transition focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";

  const sizeClasses = {
    sm: "px-3 py-1 text-sm",
    md: "px-4 py-2 text-sm",
    lg: "px-5 py-3 text-base",
  };

  const variantClasses = {
    primary: "bg-[#3daf84] text-white hover:bg-[#36936e]",
    outline: "border border-gray-300 bg-white text-gray-800 hover:bg-gray-100",
    destructive: "bg-red-600 text-white hover:bg-red-700",
    ghost: "bg-transparent text-gray-700 hover:bg-gray-100",
  };

  const widthClass = fullWidth ? "w-full" : "";

  return cn(base, sizeClasses[size], variantClasses[variant], widthClass);
};

// ✅ Button now supports ref
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className = "",
      variant = "primary",
      size = "md",
      fullWidth = false,
      loading = false,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants(variant, size, fullWidth), className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <span className="animate-spin mr-2 w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
        )}
        {children}
      </button>
    );
  }
);

// For display name in React DevTools (optional)
Button.displayName = "Button";
