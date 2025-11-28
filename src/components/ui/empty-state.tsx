
"use client";

import React from 'react';

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LucideIcon } from "@/components/ui/lucide-icon";

// --- 📦 API (Props) Definition ---
export interface EmptyStateProps {
  /** The primary title of the empty state (e.g., "No Documents Found"). */
  title: string;
  /** The detailed descriptive message. */
  message: string;
  /** Optional label for the primary action button. */
  actionLabel?: string;
  /** Optional icon for the primary action button. Defaults to PlusCircle. */
  actionIcon?: string;
  /** Callback function when the primary action button is clicked. */
  onActionClick?: () => void;
  /** The main icon to display prominently in the empty state. Defaults to FileText. */
  mainIcon?: string;
  /** Optional class name for the container div. */
  className?: string;
}

/**
 * A professional, accessible, and responsive component for indicating the absence of data.
 * It guides the user with a clear message and an optional call-to-action.
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  message,
  actionLabel,
  actionIcon = "PlusCircle",
  onActionClick,
  mainIcon = "FileText",
  className,
}) => {
  const showAction = actionLabel && onActionClick;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center p-8 sm:p-12 md:p-16 border-2 border-dashed border-border rounded-lg bg-card transition-colors duration-200",
        className
      )}
      role="status" // ARIA role to indicate status information
      aria-live="polite"
    >
      {/* Main Icon */}
      <div className="mb-4 p-3 rounded-full bg-muted text-muted-foreground border border-border">
        <LucideIcon name={mainIcon} className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
      </div>

      {/* Title */}
      <h3 className="text-xl font-semibold text-foreground mb-2">{title}</h3>

      {/* Message */}
      <p className="max-w-md text-sm text-muted-foreground mb-6">{message}</p>

      {/* Action Button (Optional) */}
      {showAction && (
        <Button
          onClick={onActionClick}
          className="transition-shadow duration-200 hover:shadow-md"
          aria-label={actionLabel}
        >
          <LucideIcon name={actionIcon} className="h-4 w-4 mr-2" aria-hidden="true" />
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
