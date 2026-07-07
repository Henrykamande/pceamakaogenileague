import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "default" | "secondary" | "outline";
    size?: "default" | "icon";
    asChild?: boolean;
}

const buttonStyles = {
    default: "bg-brand text-white hover:bg-brand-dark",
    secondary: "bg-slate-800 text-white hover:bg-slate-700",
    outline: "border border-slate-300 bg-white hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900",
};

const sizeStyles = {
    default: "h-10 px-4 py-2",
    icon: "h-10 w-10 p-0",
};

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = "default", size = "default", asChild = false, children, ...props }, ref) => {
        if (asChild) {
            if (!React.isValidElement(children)) return null;
            return React.cloneElement(children as React.ReactElement<any>, {
                className: cn(
                    "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50",
                    buttonStyles[variant],
                    sizeStyles[size],
                    className,
                ),
                ...props,
            } as any);
        }

        return (
            <button
                ref={ref}
                className={cn(
                    "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50",
                    buttonStyles[variant],
                    sizeStyles[size],
                    className,
                )}
                {...props}
            >
                {children}
            </button>
        );
    },
);
Button.displayName = "Button";

export { Button };
