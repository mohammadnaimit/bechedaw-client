"use client";

import { Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OPEN_ASSISTANT_EVENT } from "@/lib/assistant-types";

/**
 * Any page can render this button to open the floating Bechedaw Assistant
 * widget (it dispatches the same window event the widget listens for).
 */
export default function AssistantOpenButton({
  label = "Ask Bechedaw Assistant",
  size = "lg",
  variant = "outline",
  className,
}: {
  label?: string;
  size?: "default" | "sm" | "lg" | "icon";
  variant?: "default" | "outline" | "secondary" | "ghost";
  className?: string;
}) {
  return (
    <Button
      type="button"
      size={size}
      variant={variant}
      className={className}
      onClick={() => window.dispatchEvent(new Event(OPEN_ASSISTANT_EVENT))}
    >
      <Bot className="mr-1 size-4" /> {label}
    </Button>
  );
}
