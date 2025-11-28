
"use client";

import * as React from "react";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { LucideIcon } from "@/components/ui/lucide-icon";
import { type ColumnDef } from "@/components/ui/data-table";

interface CollapsibleTableSectionProps<TData> {
  isOpen: boolean;
  onOpenChange: (_isOpen: boolean) => void;
  triggerTitle: string;
  columns: ColumnDef<TData>[];
  data: TData[];
}

export function CollapsibleTableSection<TData>({
  isOpen,
  onOpenChange,
  triggerTitle,
  columns,
  data,
}: CollapsibleTableSectionProps<TData>) {
  return (
    <Collapsible open={isOpen} onOpenChange={onOpenChange}>
      <CollapsibleTrigger asChild>
        <Button variant="link" className="p-0 h-auto text-muted-foreground">
          <LucideIcon name={isOpen ? "ChevronDown" : "ChevronRight"} className="h-4 w-4 mr-1" />
          {triggerTitle}
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="rounded-md border mt-2">
          <Table>
            <TableBody>
              {data.map((item, rowIndex) => (
                <TableRow key={rowIndex}>
                  {columns.map((column, colIndex) => (
                    <TableCell key={colIndex}>
                      {column.cell ? column.cell({ row: item } as any) : (item as any)[column.accessorKey as string]}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
