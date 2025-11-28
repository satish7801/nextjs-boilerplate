
"use client"

import * as React from "react"
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination"

interface PaginatorProps {
    currentPage: number
    totalPages: number
    onPageChange: (page: number) => void
    showPreviousNext?: boolean
}

export function Paginator({
    currentPage,
    totalPages,
    onPageChange,
    showPreviousNext = true,
}: PaginatorProps) {
    const generatePaginationItems = () => {
        const items = []
        const maxVisiblePages = 5

        if (totalPages <= maxVisiblePages) {
            for (let i = 1; i <= totalPages; i++) {
                items.push(i)
            }
        } else {
            items.push(1)
            if (currentPage > 3) {
                items.push("ellipsis-start")
            }

            const start = Math.max(2, currentPage - 1)
            const end = Math.min(totalPages - 1, currentPage + 1)

            for (let i = start; i <= end; i++) {
                items.push(i)
            }

            if (currentPage < totalPages - 2) {
                items.push("ellipsis-end")
            }
            items.push(totalPages)
        }

        return items
    }

    return (
        <Pagination>
            <PaginationContent>
                {showPreviousNext && (
                    <PaginationItem>
                        <PaginationPrevious
                            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                            disabled={currentPage === 1}
                            aria-disabled={currentPage === 1}
                            className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                        />
                    </PaginationItem>
                )}

                {generatePaginationItems().map((item, index) => (
                    <PaginationItem key={index}>
                        {typeof item === "number" ? (
                            <PaginationLink
                                isActive={currentPage === item}
                                onClick={() => onPageChange(item)}
                                className="cursor-pointer"
                            >
                                {item}
                            </PaginationLink>
                        ) : (
                            <PaginationEllipsis />
                        )}
                    </PaginationItem>
                ))}

                {showPreviousNext && (
                    <PaginationItem>
                        <PaginationNext
                            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
                            disabled={currentPage === totalPages}
                            aria-disabled={currentPage === totalPages}
                            className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                        />
                    </PaginationItem>
                )}
            </PaginationContent>
        </Pagination>
    )
}
