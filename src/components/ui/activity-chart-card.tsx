
"use client";

import * as React from "react";
import { motion, type Variants } from "framer-motion";
import { ChevronDown, TrendingUp } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

// Prop definition for individual data points
interface ActivityDataPoint {
  day: string;
  value: number;
}

// Prop definition for the component
interface ActivityChartCardProps {
  title?: string;
  totalValue: string;
  data: ActivityDataPoint[];
  className?: string;
  dropdownOptions?: string[];
}

/**
 * A responsive and animated card component to display weekly activity data.
 * Features a bar chart animated with Framer Motion and supports shadcn theming.
 */
export const ActivityChartCard = ({
  title = "Activity",
  totalValue,
  data,
  className,
  dropdownOptions = ["Weekly", "Monthly", "Yearly"],
}: ActivityChartCardProps) => {
  const [selectedRange, setSelectedRange] = React.useState(
    dropdownOptions[0] || ""
  );

  // Find the maximum value in the data to normalize bar heights
  const maxValue = React.useMemo(() => {
    if (!data || data.length === 0) return 1; // Avoid division by zero
    return data.reduce((max, item) => (item.value > max ? item.value : max), 0) || 1;
  }, [data]);

  // Framer Motion variants for animations
  const chartVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1, // Animate each child (bar) with a delay
      },
    },
  };

  const barVariants: Variants = {
    hidden: { scaleY: 0, opacity: 0, transformOrigin: "bottom" },
    visible: {
      scaleY: 1,
      opacity: 1,
      transformOrigin: "bottom",
      transition: {
        duration: 0.5,
        ease: "anticipate",
      },
    },
  };

  return (
    <Card
      className={cn("w-full", className)}
      aria-labelledby="activity-card-title"
    >
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle id="activity-card-title">{title}</CardTitle>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center gap-1 text-sm"
                aria-haspopup="true"
              >
                {selectedRange}
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {dropdownOptions.map((option) => (
                <DropdownMenuItem
                  key={option}
                  onSelect={() => setSelectedRange(option)}
                >
                  {option}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          {/* Total Value */}
          <div className="flex flex-col">
            <p className="text-5xl font-bold tracking-tighter text-foreground">
              {totalValue}
            </p>
            <CardDescription className="flex items-center gap-1">
              <TrendingUp className="h-4 w-4 text-emerald-500" />
              +12% from last period
            </CardDescription>
          </div>

          {/* Bar Chart Wrapper */}
          <div className="w-full">
            <motion.div
                key={selectedRange} // Re-trigger animation when range changes
                className="flex h-28 w-full items-end justify-between gap-2"
                variants={chartVariants}
                initial="hidden"
                animate="visible"
                aria-label="Activity chart"
              >
                {data.map((item, index) => (
                  <div
                    key={index}
                    className="flex h-full w-full flex-col items-center justify-end gap-2"
                    role="presentation"
                  >
                    <motion.div
                      className="w-full rounded-md bg-primary"
                      style={{
                        height: `${maxValue > 0 ? (item.value / maxValue) * 100 : 0}%`,
                      }}
                      custom={index}
                      variants={barVariants}
                      aria-label={`${item.day}: ${item.value}`}
                    />
                    <span className="text-xs text-muted-foreground">
                      {item.day}
                    </span>
                  </div>
                ))}
              </motion.div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
