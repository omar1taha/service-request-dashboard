"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLayoutEffect, useRef, useState } from "react";
import {
  dangerButton,
  errorNotice,
  secondaryButton,
  successNotice,
} from "@/components/styles";
import { apiFetch, errorText } from "@/lib/api-client";
import type { ServiceRequest } from "@/lib/api-types";

function focusOnMount(element: HTMLElement | null) {
  element?.focus();
}

export function CancelRequest({ request }: { request: ServiceRequest }) {
  const queryClient = useQueryClient();
  const [isConfirming, setIsConfirming] = useState(false);
  const mutationKey = ["cancel-request", request.id];

  const cancel = useMutation({
    mutationKey,
    mutationFn: () =>
      apiFetch<ServiceRequest>(
        `/requests/${encodeURIComponent(request.id)}/cancel`,
        { method: "POST" },
      ),
    onSuccess: (cancelled) =>
      queryClient.setQueryData(["requests", "detail", request.id], cancelled),
    onSettled: () => {
      setIsConfirming(false);
      void queryClient.invalidateQueries({ queryKey: ["requests"] });
    },
  });

  function confirmCancel() {
    if (queryClient.isMutating({ mutationKey }) === 0) cancel.mutate();
  }

  return (
    <div className="flex flex-col items-start gap-4">
      {cancel.isSuccess && (
        <p
          ref={focusOnMount}
          tabIndex={-1}
          role="status"
          className={`${successNotice} w-full`}
        >
          {request.id} was cancelled.
        </p>
      )}
      {cancel.isError && (
        <p
          ref={focusOnMount}
          tabIndex={-1}
          role="alert"
          className={`${errorNotice} w-full`}
        >
          {request.id} was not cancelled. {errorText(cancel.error)}
        </p>
      )}

      {request.status === "pending" && (
        <button
          type="button"
          onClick={() => setIsConfirming(true)}
          className={dangerButton}
        >
          Cancel request
        </button>
      )}
      {request.status !== "pending" && !cancel.isSuccess && !cancel.isError && (
        <p className="text-sm text-slate-600">
          Only pending requests can be cancelled.
        </p>
      )}

      {isConfirming && (
        <ConfirmDialog
          request={request}
          isSubmitting={cancel.isPending}
          onConfirm={confirmCancel}
          onClose={() => setIsConfirming(false)}
        />
      )}
    </div>
  );
}

function ConfirmDialog({
  request,
  isSubmitting,
  onConfirm,
  onClose,
}: {
  request: ServiceRequest;
  isSubmitting: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cancel-title"
      aria-describedby="cancel-description"
      onCancel={(event) => {
        event.preventDefault();
        if (!isSubmitting) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-white p-6 text-slate-900 shadow-xl backdrop:bg-teal-950/60"
    >
      <h2 id="cancel-title" className="text-lg font-bold">
        Cancel {request.id}?
      </h2>
      <p id="cancel-description" className="mt-2">
        This cancels the request for {request.customer}. You can’t undo this.
      </p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className={secondaryButton}
        >
          Keep request
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isSubmitting}
          className={dangerButton}
        >
          {isSubmitting ? "Cancelling…" : "Yes, cancel it"}
        </button>
      </div>
    </dialog>
  );
}
