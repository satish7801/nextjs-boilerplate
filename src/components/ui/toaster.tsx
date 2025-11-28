
"use client"

import { AlertToast } from "./alert-toast"

import { useToast } from "@/hooks/use-toast"
import {
  Toast,
  ToastClose,
  ToastProvider,
  ToastViewport,
} from "@/components/ui/toast"


export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastProvider>
        {toasts.map(function ({ id, title, description, ...props }) {
            return (
            <Toast key={id} {...props}>
                <AlertToast
                    title={title as string}
                    description={description as string}
                    variant={props.variant}
                />
                <ToastClose />
            </Toast>
            )
        })}
      <ToastViewport />
    </ToastProvider>
  )
}
