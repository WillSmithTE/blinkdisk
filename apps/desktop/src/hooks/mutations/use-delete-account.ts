import { showErrorToast } from "@desktop/lib/error";
import { trpc } from "@desktop/lib/trpc";
import { useMutation } from "@tanstack/react-query";

export function useDeleteAccount({ onSuccess }: { onSuccess?: () => void }) {
  return useMutation({
    mutationKey: ["account", "delete"],
    mutationFn: async () => {
      await trpc.account.delete.mutate();
    },
    onError: showErrorToast,
    onSuccess,
  });
}
