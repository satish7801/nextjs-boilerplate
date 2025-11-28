
"use client"

import { useTheme } from "next-themes"

import { cn } from "@/lib/utils"
import { LucideIcon } from "@/components/ui/lucide-icon"

interface ThemeToggleProps {
  className?: string
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const isDark = resolvedTheme === "dark"

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark")
  }

  return (
    <div
      className={cn(
        "relative flex h-8 w-16 cursor-pointer items-center rounded-full border border-input bg-secondary p-1 transition-colors duration-300",
        className
      )}
      onClick={toggleTheme}
      role="button"
      tabIndex={0}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
    >
      <div
        className={cn(
          "absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-background shadow-md transition-transform duration-300 ease-in-out",
          isDark ? "translate-x-8" : "translate-x-0"
        )}
      >
        {isDark ? (
            <LucideIcon name="Moon" className="h-4 w-4 text-primary" />
        ) : (
            <LucideIcon name="Sun" className="h-4 w-4 text-primary" />
        )}
      </div>
      <div className="flex w-full justify-around">
        <LucideIcon name="Sun" className={cn("h-4 w-4", !isDark ? "text-transparent" : "text-muted-foreground")} />
        <LucideIcon name="Moon" className={cn("h-4 w-4", isDark ? "text-transparent" : "text-muted-foreground")} />
      </div>
    </div>
  )
}
