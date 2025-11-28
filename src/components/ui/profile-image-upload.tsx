
"use client"

import * as React from "react"
import { useCallback } from "react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { LucideIcon } from "@/components/ui/lucide-icon"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"

interface ProfileImageUploadProps {
    currentImage?: string | null
    userName?: string
    onUpload: (_file: File) => Promise<void>
    onRemove?: () => Promise<void>
    isUploading?: boolean
    size?: "sm" | "md" | "lg" | "xl" | "2xl"
}

export function ProfileImageUpload({
    currentImage,
    userName = "",
    onUpload,
    onRemove,
    isUploading = false,
    size = "2xl",
}: ProfileImageUploadProps) {
    const [isDragging, setIsDragging] = React.useState(false)
    const [preview, setPreview] = React.useState<string | null>(null)
    const fileInputRef = React.useRef<HTMLInputElement>(null)

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(true)
    }, [])

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
    }, [])

    const handleDrop = useCallback(
        async (e: React.DragEvent) => {
            e.preventDefault()
            setIsDragging(false)

            const file = e.dataTransfer.files[0]
            if (file && file.type.startsWith("image/")) {
                const reader = new FileReader()
                reader.onloadend = () => {
                    setPreview(reader.result as string)
                }
                reader.readAsDataURL(file)
                await onUpload(file)
            }
        },
        [onUpload]
    )

    const handleFileSelect = useCallback(
        async (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0]
            if (file) {
                const reader = new FileReader()
                reader.onloadend = () => {
                    setPreview(reader.result as string)
                }
                reader.readAsDataURL(file)
                await onUpload(file)
            }
        },
        [onUpload]
    )

    const handleRemove = useCallback(async () => {
        setPreview(null)
        if (onRemove) {
            await onRemove()
        }
    }, [onRemove])

    const displayImage = preview || currentImage
    const fallback = userName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)

    const sizeClass = {
        sm: "h-8 w-8",
        md: "h-10 w-10",
        lg: "h-16 w-16",
        xl: "h-24 w-24",
        "2xl": "h-32 w-32",
    }[size]

    return (
        <div className="flex flex-col items-center gap-4">
            <div
                className={cn(
                    "group relative cursor-pointer transition-all duration-300",
                    isDragging && "scale-105"
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                <Avatar
                    className={cn(
                        sizeClass,
                        "transition-all duration-300 ring-2 ring-background shadow-lg",
                        isDragging && "ring-4 ring-primary ring-offset-4",
                        isUploading && "opacity-50"
                    )}
                >
                    {displayImage && <AvatarImage src={displayImage} alt={userName} />}
                    <AvatarFallback className="bg-gradient-to-br from-primary/20 to-accent/20 text-primary text-2xl font-semibold">
                        {fallback}
                    </AvatarFallback>
                </Avatar>

                {/* Overlay on hover */}
                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/60 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    {isUploading ? (
                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-white border-t-transparent" />
                    ) : (
                        <div className="flex flex-col items-center gap-1 text-white">
                            <LucideIcon name="Camera" className="h-6 w-6" />
                            <span className="text-xs font-medium">Change</span>
                        </div>
                    )}
                </div>

                {/* Upload indicator */}
                {isDragging && (
                    <div className="absolute inset-0 flex items-center justify-center rounded-full bg-primary/20 backdrop-blur-sm">
                        <LucideIcon name="Upload" className="h-8 w-8 text-primary" />
                    </div>
                )}

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    className="hidden"
                    onChange={handleFileSelect}
                    disabled={isUploading}
                />
            </div>

            <div className="flex gap-2">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                        e.stopPropagation()
                        fileInputRef.current?.click()
                    }}
                    disabled={isUploading}
                >
                    <LucideIcon name="Upload" className="mr-2 h-4 w-4" />
                    Upload Photo
                </Button>
                {displayImage && onRemove && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation()
                            handleRemove()
                        }}
                        disabled={isUploading}
                    >
                        <LucideIcon name="Trash2" className="mr-2 h-4 w-4" />
                        Remove
                    </Button>
                )}
            </div>

            <p className="text-xs text-muted-foreground text-center max-w-xs">
                Drag and drop or click to upload. JPG, PNG, or WebP (max 5MB)
            </p>
        </div>
    )
}
