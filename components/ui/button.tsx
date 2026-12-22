import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "prism-btn",
  {
    variants: {
      variant: {
        default:
          "caustic bg-primary text-primary-foreground hover:-translate-y-0.5",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:ring-destructive/40",
        outline:
          "caustic bg-card text-foreground shadow-[inset_0_0_0_1px_var(--input),var(--shadow-rest)] hover:-translate-y-0.5",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "text-foreground hover:bg-white/[0.06]",
        link: "rounded-none px-0 text-foreground underline-offset-4 hover:underline",
        // Legacy aliases kept so older routes inherit the new look.
        inverted:
          "caustic bg-primary text-primary-foreground hover:-translate-y-0.5",
        "outline-inverted":
          "border border-white/20 bg-transparent text-white hover:bg-white/10",
      },
      size: {
        // Touch floor (DESIGN.md): every size that people tap on a phone is at
        // least 44px tall on coarse pointers. CTA sizes are 44 / 48 / 52.
        default: "h-11 px-5 has-[>svg]:px-4",
        xs: "h-7 gap-1 px-3 text-xs pointer-coarse:h-10 has-[>svg]:px-2.5",
        sm: "h-9 gap-1.5 px-4 pointer-coarse:h-11 has-[>svg]:px-3",
        lg: "h-12 px-6 text-[15px] has-[>svg]:px-5",
        xl: "h-13 px-7 text-base has-[>svg]:px-6",
        icon: "size-11",
        "icon-sm": "size-9 pointer-coarse:size-11",
        "icon-xs": "size-8 pointer-coarse:size-10",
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
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        data-slot="button"
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
