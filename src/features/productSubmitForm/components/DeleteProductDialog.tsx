"use client";

import { deleteProduct } from "@/features/productDetail/actions/deleteProduct";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

type DeleteProductDialogProps = {
  productSlug: string;
  productName: string;
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

const DeleteProductDialog = ({
  productSlug,
  productName,
  open,
  onOpenChange,
}: DeleteProductDialogProps) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleDelete = async () => {
    try {
      setIsLoading(true);
      const result = await deleteProduct(productSlug);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      onOpenChange(false);
      toast.success(result.message);
      router.push("/");
    } catch (error) {
      console.error(error);
      toast.error("通信に失敗しました。もう一度お試しください。");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={isLoading ? () => {} : onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{productName}を削除しますか？</DialogTitle>
          <DialogDescription>
            削除すると元に戻せません。投稿したプロダクトを一覧と詳細ページから削除します。
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            className="cursor-pointer"
            disabled={isLoading}
          >
            {isLoading ? "削除中..." : "削除する"}
          </Button>
          <DialogClose asChild>
            <Button
              type="button"
              disabled={isLoading}
              variant="outline"
              className="cursor-pointer"
            >
              キャンセル
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteProductDialog;
