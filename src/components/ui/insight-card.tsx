
"use client";

import Link from "next/link";

import { LucideIcon } from "@/components/ui/lucide-icon";
import { StandardCard } from "@/components/ui/standard-card";
import { Button } from "@/components/ui/button";

interface InsightCardProps {
  icon: string;
  title: string;
  description: string;
  actionText?: string;
  actionHref?: string;
  variant?: 'default' | 'destructive' | 'success';
}

const variantClasses = {
    default: {
        iconBg: 'bg-primary/10',
        iconText: 'text-primary',
    },
    destructive: {
        iconBg: 'bg-destructive/10',
        iconText: 'text-destructive',
    },
    success: {
        iconBg: 'bg-green-500/10',
        iconText: 'text-green-500',
    }
}

export function InsightCard({
  icon,
  title,
  description,
  actionText,
  actionHref,
  variant = 'default',
}: InsightCardProps) {
  
  const renderAction = () => {
    if (!actionText) return null;

    const button = (
      <Button variant="outline" size="sm">
        {actionText}
      </Button>
    );

    if (actionHref) {
      return (
        <Link href={actionHref} passHref legacyBehavior>
          {button}
        </Link>
      );
    }
    
    return button;
  };

  return (
    <StandardCard
      className="h-full flex flex-col"
      footer={
        actionText && (
            <div className="flex w-full justify-end mt-auto">
                {renderAction()}
            </div>
        )
      }
    >
      <div className="flex items-start gap-4">
        <div className={`p-3 rounded-full ${variantClasses[variant].iconBg}`}>
          <LucideIcon name={icon} className={`h-6 w-6 ${variantClasses[variant].iconText}`} />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-foreground">{title}</h3>
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        </div>
      </div>
    </StandardCard>
  );
}
