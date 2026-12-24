"use client";

import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ProductEditFormInput,
  productSubmitFormSchema,
  productEditFormSchema,
  ProductFormInput,
  ProductFormValues,
} from "../schema";

type ProductSubmitFormProviderProps = 
  | {
      children: React.ReactNode;
      mode: "create";
      defaultValues?: never;
    }
  | {
      children: React.ReactNode;
      mode: "edit";
      defaultValues: ProductEditFormInput;
    };

const ProductSubmitFormProvider = ({
  children,
  mode,
  defaultValues,
}: ProductSubmitFormProviderProps) => {
  const methods = useForm<ProductFormInput, unknown, ProductFormValues>({
    resolver: zodResolver(
      mode === "edit" ? productEditFormSchema : productSubmitFormSchema,
    ),
    defaultValues: defaultValues ?? {
      productName: "",
      productTagline: "",
      productWebsite: "",
      productCategory: "",
      productTags: [],
      productDescription: "",
      productFeatures: "",
      productTechnologies: [],
      productPricingType: "",
      productThumbnail: undefined,
      productScreenshots: [],
    },
  });

  return <FormProvider {...methods}>{children}</FormProvider>;
};

export default ProductSubmitFormProvider;
