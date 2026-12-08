"use client";

import { useFormContext } from "react-hook-form";
import { submitProduct } from "../actions/submitProduct";
import { editProduct } from "../actions/editProduct";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import BasicInfoSection from "./BasicInfoSection";
import { ProductSubmitFormValues } from "../schema";
import DetailsSection from "./DetailsSection";
import MediaSection from "./MediaSection";
import SocialLinksSection from "./SocialLinksSection";
import SubmitActionBar from "./SubmitActionBar";

type ProductSubmitFormProps =
  | {
      mode: "create";
      productSlug: undefined;
    }
  | {
      mode: "edit";
      productSlug: string;
    };

const ProductSubmitForm = ({ mode, productSlug }: ProductSubmitFormProps) => {
  const methods = useFormContext<ProductSubmitFormValues>();
  const { reset } = methods;
  const router = useRouter();

  const onSubmit = async (data: ProductSubmitFormValues) => {
    try {
      let result;

      if (mode === "create") {
        result = await submitProduct(data);
      } else {
        result = await editProduct(data, productSlug);
      }

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      if (mode === "create") {
        toast.success("プロダクトを投稿しました");
        reset();
      } else {
        toast.success("プロダクトを更新しました");
        router.push(`/products/${productSlug}`);
      }
    } catch {
      toast.error("通信に失敗しました。もう一度お試しください。");
    }
  };

  return (
    <form onSubmit={methods.handleSubmit(onSubmit)}>
      <BasicInfoSection />
      <DetailsSection />
      <MediaSection />
      <SocialLinksSection />
      <SubmitActionBar mode={mode} productHref={`/products/${productSlug}`} />
    </form>
  );
};

export default ProductSubmitForm;
