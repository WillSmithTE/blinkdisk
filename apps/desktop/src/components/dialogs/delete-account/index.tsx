import { useDeleteAccount } from "@desktop/hooks/mutations/use-delete-account";
import { useDeleteAccountDialog } from "@desktop/hooks/state/use-delete-account-dialog";
import { useAuth } from "@desktop/hooks/use-auth";
import { useAppTranslation } from "@hooks/use-app-translation";
import { Button } from "@ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@ui/dialog";
import { useCallback } from "react";

export function DeleteAccountDialog() {
  const { t } = useAppTranslation("settings.account.deleteDialog");

  const { isOpen, setIsOpen } = useDeleteAccountDialog();
  const { logout } = useAuth();

  const onSuccess = useCallback(async () => {
    setIsOpen(false);
    await logout();
  }, [setIsOpen, logout]);

  const { mutate: mutateDelete, isPending: isDeletePending } =
    useDeleteAccount({
      onSuccess,
    });

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="w-105">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-6">
          <Button onClick={() => setIsOpen(false)} variant="outline">
            {t("cancel")}
          </Button>
          <Button
            loading={isDeletePending}
            onClick={() => mutateDelete()}
            variant="destructive"
          >
            {t("continue")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
