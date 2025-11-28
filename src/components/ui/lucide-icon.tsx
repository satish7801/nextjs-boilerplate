
"use client";

import { icons, type LucideProps } from "lucide-react";

interface LucideIconProps extends LucideProps {
  name: string;
}

export const LucideIcon = ({ name, ...props }: LucideIconProps) => {
  const IconComponent = (icons as Record<string, React.FC<LucideProps>>)[name];

  if (!IconComponent) {
    // Return a default icon or null to prevent errors for invalid names
    return null;
  }

  return <IconComponent {...props} />;
};
