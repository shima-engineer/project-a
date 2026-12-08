"use client";

import type { ReactElement } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type ConfirmDialogProps = {
  render: ReactElement;
  onConfirm: () => void;
};

const ConfirmDialog = ({ render, onConfirm }: ConfirmDialogProps) => {
  return (
    <Dialog>
      <DialogTrigger asChild>{render}</DialogTrigger>

      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>変更を破棄しますか？</DialogTitle>
          <DialogDescription>
            保存していない変更は失われます。この操作は元に戻せません。
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-end gap-2">
          <DialogClose asChild>
            <Button type="button" variant="outline">
              編集を続ける
            </Button>
          </DialogClose>

          <Button type="button" variant="destructive" onClick={onConfirm}>
            変更を破棄
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmDialog;
