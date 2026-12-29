"use client";

import { icons } from "lucide-react";
import { Icon } from "@/components/common/icon";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui";
import { cn } from "@/lib/utils";

export type ActionVariant = "default" | "destructive" | "outline";

export type ActionItem<T> = {
  label: string;
  onClick: (data: T) => void;
  icon?: keyof typeof icons;
  variant?: ActionVariant;
  className?: string;
};

export type SeparatorItem = {
  type: "separator";
};

export type Action<T> = ActionItem<T> | SeparatorItem;

type Props<T> = {
  data: T;
  actions: Action<T>[];
};

const variantStyles: Record<ActionVariant, string> = {
  default: "",
  destructive: "text-destructive focus:text-destructive focus:bg-destructive/15 bg-destructive/5",
  outline: "text-muted-foreground opacity-60",
};

function isSeparator<T>(action: Action<T>): action is SeparatorItem {
  return "type" in action && action.type === "separator";
}

export function ButtonOnlyAction<T>({ data, actions }: Props<T>) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          className="rounded-full shadow-none"
          aria-label="Abrir menu de acções"
        >
          <Icon name="Ellipsis" size={16} aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="space-y-1">
        {actions.map((action, index) => {
          if (isSeparator(action)) {
            return <DropdownMenuSeparator key={`separator-${index}`} />;
          }

          const variant = action.variant || "default";
          const itemKey = action.label + index;

          return (
            <DropdownMenuItem
              key={itemKey}
              onClick={() => action.onClick(data)}
              className={cn(variantStyles[variant], action.className)}
            >
              {action.icon && (
                <Icon
                  name={action.icon}
                  size={18}
                  className="mr-2 [&>svg]:text-current"
                  aria-hidden="true"
                />
              )}
              {action.label}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}