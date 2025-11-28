

"use client";

import { useState, useEffect } from "react";


import { Label } from "./label";
import { Textarea } from "./textarea";
import { Button } from "./button";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export interface ConfirmationDialogConfig {
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  confirmVariant?: "default" | "destructive";
  requiresComment?: boolean;
  customContent?: React.ReactNode;
}

interface ActionConfirmationDialogProps {
  isOpen: boolean;
  onOpenChange: (_isOpen: boolean) => void;
  onConfirm: (_comment?: string) => void;
  config: ConfirmationDialogConfig | null;
}

export function ActionConfirmationDialog({
  isOpen: _isOpen,
  onOpenChange,
  onConfirm,
  config,
}: ActionConfirmationDialogProps) {
  const [_comment, setComment] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!_isOpen) {
      setComment("");
      setError("");
    }
  }, [_isOpen]);

  if (!config) {
    return null;
  }

  const {
    title,
    description,
    confirmText = "Confirm",
    cancelText = "Cancel",
    confirmVariant = "default",
    requiresComment = false,
    customContent = null,
  } = config;

  const handleConfirm = () => {
    if (requiresComment && !_comment.trim()) {
      setError("A comment is required to proceed.");
      return;
    }
    setError("");
    onConfirm(_comment);
  };

  return (
    <AlertDialog open={_isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>

        {customContent && <div className="py-2">{customContent}</div>}

        {requiresComment && (
          <div className="space-y-2 py-2">
            <Label htmlFor="confirmation-comment">Reason / Comment</Label>
            <Textarea
              id="confirmation-comment"
              value={_comment}
              onChange={(e) => {
                setComment(e.target.value)
                if (error) setError("");
              }}
              placeholder="Provide a reason..."
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel>{cancelText}</AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button onClick={handleConfirm} variant={confirmVariant}>
              {confirmText}
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
