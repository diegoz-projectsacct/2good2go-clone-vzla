"use client";

import { useRef, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LoaderIcon } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ActionResult } from "@/lib/action";

type Action = (formData: FormData) => Promise<ActionResult | void>;

interface ActionFormProps {
  action: Action;
  children: ReactNode;
  className?: string;
  /** toast shown on success */
  success?: string;
  resetOnSuccess?: boolean;
  /** native confirm() before submitting */
  confirm?: string;
  onSuccess?: (res: ActionResult | void) => void;
}

/** <form> for server actions: pending state, toast on error/success, router.refresh(). */
export function ActionForm({ action, children, className, success, resetOnSuccess, confirm, onSuccess }: ActionFormProps) {
  const ref = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <form
      ref={ref}
      aria-busy={pending}
      className={cn(pending && "pointer-events-none opacity-70", className)}
      onSubmit={(e) => {
        e.preventDefault();
        if (confirm && !window.confirm(confirm)) return;
        // include the clicked button's name/value (multi-button forms)
        const fd = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
        startTransition(async () => {
          const res = await action(fd);
          if (res?.error) {
            toast.error(res.error);
            return;
          }
          if (success) toast.success(success);
          if (resetOnSuccess) ref.current?.reset();
          onSuccess?.(res);
          router.refresh();
        });
      }}
    >
      <fieldset disabled={pending} className="contents">
        {children}
      </fieldset>
    </form>
  );
}

/** Single-button form, e.g. "Aprobar pago". Extra fields go in `hidden`. */
export function ActionButton({
  action,
  children,
  success,
  confirm,
  hidden,
  variant,
  size,
  className,
}: {
  action: Action;
  children: ReactNode;
  success?: string;
  confirm?: string;
  hidden?: Record<string, string>;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
}) {
  return (
    <ActionForm action={action} success={success} confirm={confirm} className="inline-flex">
      {hidden && Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <Button type="submit" variant={variant} size={size} className={className}>
        {children}
      </Button>
    </ActionForm>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <LoaderIcon className={cn("h-4 w-4 animate-spin", className)} />;
}
