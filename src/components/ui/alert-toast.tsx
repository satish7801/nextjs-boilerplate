
"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  AlertTriangle,
  Info,
  XOctagon,
} from "lucide-react";

import { cn } from "@/lib/utils";

// Define variants for the alert toast using cva
const alertToastVariants = cva(
  "relative w-full max-w-sm overflow-hidden rounded-lg shadow-lg flex items-start p-4 space-x-4",
  {
    variants: {
      variant: {
        default: "bg-background border text-info-foreground border-blue-200 dark:border-blue-700",
        success: "bg-success text-success-foreground",
        warning: "bg-warning text-warning-foreground",
        info: "bg-info text-info-foreground",
        error: "bg-destructive text-destructive-foreground",
        destructive: "bg-destructive text-destructive-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

// Define icon map for different variants
const iconMap = {
  success: CheckCircle2,
  warning: AlertTriangle,
  info: Info,
  error: XOctagon,
  destructive: XOctagon,
  default: Info
};

// Define icon color classes
const iconColorClasses: Record<string, string> = {
    success: "text-success-foreground",
    warning: "text-warning-foreground",
    info: "text-info-foreground",
    error: "text-destructive-foreground",
    destructive: "text-destructive-foreground",
    default: "text-blue-500",
};

type DivProps = Omit<React.HTMLAttributes<HTMLDivElement>,
  | 'onAnimationStart'
  | 'onDrag'
  | 'onDragEnd'
  | 'onDragStart'
  | 'onDragEnter'
  | 'onDragLeave'
  | 'onDragOver'
>;


export interface AlertToastProps
  extends DivProps,
    VariantProps<typeof alertToastVariants> {
  /** The title of the alert. */
  title: string;
  /** A more detailed description for the alert. */
  description: string;
  /** A function to call when the alert is dismissed. */
  onClose?: () => void;
  styleVariant?: 'default' | 'filled'; // Kept for compatibility but not used in styling logic now
}

const AlertToast = React.forwardRef<HTMLDivElement, AlertToastProps>(
  ({ className, variant = 'info', title, description, ...props }, ref) => {
    const effectiveVariant = variant === 'default' ? 'info' : variant;
    const Icon = iconMap[effectiveVariant || 'info'];

    // If a variant is 'default', we'll use the 'info' colors but with a default background.
    // The cva handles the destructive variant separately.
    const isDefaultStyle = variant === 'default';

    return (
      <motion.div
        ref={ref}
        role="alert"
        layout
        initial={{ opacity: 0, y: 50, scale: 0.3 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.5 }}
        transition={{
          type: "spring",
          stiffness: 260,
          damping: 20,
        }}
        className={cn(alertToastVariants({ variant: isDefaultStyle ? 'default' : variant }), className)}
        {...props}
      >
        {/* Icon */}
        <div className="flex-shrink-0 pt-0.5">
          <Icon className={cn("h-6 w-6", isDefaultStyle ? iconColorClasses.default : iconColorClasses[effectiveVariant || 'info'])} aria-hidden="true" />
        </div>

        {/* Content */}
        <div className="flex-1">
          <p className="text-sm font-semibold">{title}</p>
          <p className="text-sm opacity-90">{description}</p>
        </div>
        
      </motion.div>
    );
  }
);

AlertToast.displayName = "AlertToast";

export { AlertToast, alertToastVariants };
