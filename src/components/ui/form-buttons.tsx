"use client";

import { Button } from "@/components/ui/button";

interface FormButtonsProps {
  onCancel: () => void;
  isSubmitting: boolean;
  submitText: string;
  submittingText: string;
  formId: string;
  cancelText?: string;
}

export function FormButtons({
  onCancel,
  isSubmitting,
  submitText,
  submittingText,
  formId,
  cancelText = "Cancel",
}: FormButtonsProps) {
  return (
    <div className="w-full flex justify-end gap-2">
      <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
        {cancelText}
      </Button>
      <Button type="submit" form={formId} disabled={isSubmitting}>
        {isSubmitting ? submittingText : submitText}
      </Button>
    </div>
  );
}
