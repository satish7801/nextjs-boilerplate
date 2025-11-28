
"use client";

import React from "react";
import Link from "next/link";
import { MoreHorizontal } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { LucideIcon } from "@/components/ui/lucide-icon";

export type ActionItem = {
  label: string;
  icon?: string;
  subLabel?: string;
  tertiaryLabel?: string;
  onClick?: () => void;
  href?: string;
  isDestructive?: boolean;
  disabled?: boolean;
  className?: string;
  type?: "item"; // Explicitly mark as an item
} | {
  type: "separator";
};


interface ActionsDropdownProps {
  items: ActionItem[];
  label?: string;
  triggerButton?: React.ReactNode;
  contentWidth?: string;
}

export function ActionsDropdown({ items, label, triggerButton, contentWidth }: ActionsDropdownProps) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        {triggerButton || (
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={contentWidth}>
        {label && <DropdownMenuLabel>{label}</DropdownMenuLabel>}
        {label && <DropdownMenuSeparator />}
        {items.map((item, index) => {
          if (item.type === "separator") {
            return <DropdownMenuSeparator key={`separator-${index}`} />;
          }

          const menuItemContent = (
            <div className={cn("flex w-full items-start gap-2", item.className)}>
              {item.icon && <LucideIcon name={item.icon} className="mr-2 h-4 w-4 mt-1 flex-shrink-0" />}
              <div className="flex-1">
                <span className="font-medium">{item.label}</span>
                {item.subLabel && <p className="text-xs text-muted-foreground truncate w-full">{item.subLabel}</p>}
                {item.tertiaryLabel && <p className="text-xs text-muted-foreground/70">{item.tertiaryLabel}</p>}
              </div>
            </div>
          );

          const menuItem = (
            <DropdownMenuItem
              key={item.label + index}
              onClick={(e) => {
                if (item.onClick) {
                  e.preventDefault(); // Prevent closing if it's just an action
                  item.onClick();
                }
              }}
              disabled={item.disabled}
              className={cn(
                "cursor-pointer w-full",
                item.isDestructive && "text-destructive focus:bg-destructive/10 focus:text-destructive"
              )}
              asChild={!!item.href}
            >
              {item.href ? (
                <Link href={item.href}>
                  {menuItemContent}
                </Link>
              ) : (
                menuItemContent
              )}
            </DropdownMenuItem>
          );

          return menuItem;
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
