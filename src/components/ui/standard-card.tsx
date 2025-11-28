
"use client";

import * as React from "react";

import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";

interface StandardCardProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  headerActions?: React.ReactNode;
}

export function StandardCard({ title, description, children, footer, className, headerActions }: StandardCardProps) {
  return (
    <Card className={className}>
      {(title || headerActions) && (
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex-1">
                  {title && <CardTitle>{title}</CardTitle>}
                  {description && <CardDescription className="mt-2" >{description}</CardDescription>}
              </div>
              {headerActions && <div className="flex items-center gap-2">{headerActions}</div>}
          </div>
        </CardHeader>
      )}
      <CardContent>
        {children}
      </CardContent>
      {footer && <CardFooter>{footer}</CardFooter>}
    </Card>
  );
}
