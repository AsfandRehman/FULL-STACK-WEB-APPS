import * as React from "react";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className = "", ...props }, ref) => (
  <input
    ref={ref}
    className={`w-full px-4 py-2 text-sm border rounded-md outline-none focus:ring-2 focus:ring-orange-500 ${className}`}
    {...props}
  />
));
Input.displayName = "Input";
