
"use client";

import { LucideIcon } from "./lucide-icon";

import { Meteors } from "@/components/ui/meteors";
import { StandardCard } from "@/components/ui/standard-card";

interface FeatureCardProps {
  icon: string;
  title: string;
  description: string;
  meteorCount?: number;
}

export function FeatureCard({ icon, title, description, meteorCount = 0 }: FeatureCardProps) {
  return (
    <StandardCard
      title={title}
      description={description}
      className="relative overflow-hidden text-center"
    >
      {meteorCount > 0 && <Meteors number={meteorCount} />}
       <div className="flex flex-col items-center gap-4 pt-4">
        <div className="p-3 bg-primary/10 rounded-full">
          <LucideIcon name={icon} className="h-8 w-8 text-primary" />
        </div>
      </div>
    </StandardCard>
  );
}
