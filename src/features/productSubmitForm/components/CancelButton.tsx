"use client";

import { Button, buttonVariants } from "@/components/ui/button";
import { useFormContext } from "react-hook-form";
import Link from "next/link";
import ConfirmDialog from "@/features/productSubmitForm/components/ConfirmDialog";
import { useRouter } from "next/navigation";

const CancelButton = ({ productHref }: { productHref: string }) => {
  const {
    formState: { isDirty },
  } = useFormContext();
  const router = useRouter();

  const handleBackClick = () => {
    router.push(productHref);
  };

  return (
    <div>
      {isDirty ? (
        <ConfirmDialog
          render={
            <Button variant="outline" type="button">
              キャンセル
            </Button>
          }
          onConfirm={handleBackClick}
        />
      ) : (
        <Link
          onClick={handleBackClick}
          href={productHref}
          className={buttonVariants({ variant: "outline" })}
        >
          キャンセル
        </Link>
      )}
    </div>
  );
};

export default CancelButton;
