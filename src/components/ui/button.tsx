import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 relative overflow-hidden",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-hope hover:bg-primary/90 hover:shadow-lg hover:-translate-y-0.5 hover:scale-105 active:scale-95 before:absolute before:inset-0 before:bg-white/20 before:translate-y-full hover:before:translate-y-0 before:transition-transform before:duration-300",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90 hover:-translate-y-0.5 active:scale-95",
        outline:
          "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground hover:-translate-y-0.5 hover:scale-105 active:scale-95",
        secondary:
          "bg-secondary text-secondary-foreground shadow-compassion hover:bg-secondary/80 hover:shadow-lg hover:-translate-y-0.5 hover:scale-105 active:scale-95",
        ghost: "hover:bg-accent hover:text-accent-foreground hover:scale-105 active:scale-95",
        link: "text-primary underline-offset-4 hover:underline hover:scale-105 active:scale-95",
        hero: "bg-gradient-hero text-primary-foreground shadow-hope hover:shadow-compassion hover:-translate-y-1 hover:scale-105 active:scale-95 border border-primary-glow/20 font-semibold before:absolute before:inset-0 before:bg-white/10 before:translate-x-full hover:before:translate-x-0 before:transition-transform before:duration-500",
        donate: "bg-gradient-hope text-primary-foreground shadow-hope hover:shadow-urgent hover:-translate-y-0.5 hover:scale-105 active:scale-95 border border-primary-glow/30 font-semibold before:absolute before:inset-0 before:bg-white/20 before:skew-x-12 before:-translate-x-full hover:before:translate-x-full before:transition-transform before:duration-700",
        urgent: "bg-gradient-urgent text-accent-foreground shadow-urgent hover:shadow-lg hover:-translate-y-0.5 hover:scale-105 active:scale-95 animate-pulse font-semibold before:absolute before:inset-0 before:bg-white/30 before:translate-y-full hover:before:translate-y-0 before:transition-transform before:duration-300",
        crypto: "bg-secondary/10 text-secondary border-2 border-secondary/20 hover:bg-secondary hover:text-secondary-foreground hover:border-secondary hover:-translate-y-0.5 hover:scale-105 active:scale-95 font-medium",
        success: "bg-green-600 text-white shadow-lg hover:bg-green-700 hover:-translate-y-0.5 hover:scale-105 active:scale-95 font-semibold animate-in slide-in-from-bottom-4 duration-500",
        loading: "bg-muted text-muted-foreground cursor-not-allowed animate-pulse",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  loading?: boolean
  success?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading, success, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    
    const effectiveVariant = loading ? "loading" : success ? "success" : variant
    
    return (
      <Comp
        className={cn(buttonVariants({ variant: effectiveVariant, size, className }))}
        ref={ref}
        disabled={loading || props.disabled}
        {...props}
      >
        {loading && (
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2" />
        )}
        {success && (
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        )}
        {children}
      </Comp>
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
