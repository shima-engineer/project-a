"use client";

import type { ReactElement } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type DeleteProductDialogProps = {
  onConfirm: () => void;
  productName: string;
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

const DeleteProductDialog = ({
  onConfirm,
  productName,
  open,
  onOpenChange,
}: DeleteProductDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{productName}を削除しますか？</DialogTitle>
          <DialogDescription>
            削除すると元に戻せません。投稿したプとダクトを一覧と詳細ページから削除します。
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
            className="cursor-pointer"
          >
            削除する
          </Button>
          <DialogClose asChild>
            <Button type="button" variant="outline" className="cursor-pointer">
              キャンセル
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteProductDialog;
