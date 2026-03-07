"use client";

import { AlertTriangle, Info, X, XCircle } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

type DialogVariant = "danger" | "warning" | "info";

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: DialogVariant;
  isLoading?: boolean;
}

const variantConfig: Record<
  DialogVariant,
  { icon: React.ReactNode; iconBg: string; confirmVariant: "danger" | "primary" | "secondary" }
> = {
  danger: {
    icon: <XCircle className="h-6 w-6 text-red-600" />,
    iconBg: "bg-red-100",
    confirmVariant: "danger",
  },
  warning: {
    icon: <AlertTriangle className="h-6 w-6 text-amber-600" />,
    iconBg: "bg-amber-100",
    confirmVariant: "primary",
  },
  info: {
    icon: <Info className="h-6 w-6 text-blue-600" />,
    iconBg: "bg-blue-100",
    confirmVariant: "primary",
  },
};

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  variant = "danger",
  isLoading = false,
}: ConfirmDialogProps) {
  if (!open) return null;

  const config = variantConfig[variant];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 mx-4 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl animate-in zoom-in-95 fade-in duration-200">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="flex flex-col items-center text-center">
          <div className={cn("mb-4 flex h-14 w-14 items-center justify-center rounded-full", config.iconBg)}>
            {config.icon}
          </div>
          <h2 className="font-heading text-xl font-semibold text-foreground mb-2">
            {title}
          </h2>
          <p className="text-sm text-gray-600 mb-6">{description}</p>
          <div className="flex w-full gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
              disabled={isLoading}
            >
              {cancelText}
            </Button>
            <Button
              variant={config.confirmVariant}
              className="flex-1"
              onClick={onConfirm}
              isLoading={isLoading}
            >
              {confirmText}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
