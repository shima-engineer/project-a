"use client";

import { useFormContext } from "react-hook-form";
import Link from "next/link";
import { MoveLeft } from "lucide-react";
import ConfirmDialog from "@/features/productSubmitForm/components/ConfirmDialog";
import { useRouter } from "next/navigation";

const ProductBackButton = ({
  productHref,
  productName,
}: {
  productHref: string;
  productName: string;
}) => {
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
            <button
              type="button"
              className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <MoveLeft />
              {productName}の詳細に戻る
            </button>
          }
          onConfirm={handleBackClick}
        />
      ) : (
        <Link
          onClick={handleBackClick}
          href={productHref}
          className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <MoveLeft />
          {productName}の詳細に戻る
        </Link>
      )}
    </div>
  );
};

export default ProductBackButton;
