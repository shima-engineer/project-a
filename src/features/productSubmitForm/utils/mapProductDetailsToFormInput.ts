import type { ProductDetails } from "@/features/productDetail/queries/getProductDetails";
import type { ProductSubmitFormInput } from "../schema";
import { productSubmitFormSchema, productEditFormSchema } from "../schema";

export const mapProductDetailsToFormInput = (
  product: NonNullable<ProductDetails>,
): ProductSubmitFormInput => {
  const category = productSubmitFormSchema.shape.productCategory.parse(
    product.categories.name,
  );

  const pricingType = productSubmitFormSchema.shape.productPricingType.parse(
    product.pricing_type,
  );

  const tags = productSubmitFormSchema.shape.productTags.parse(
    product.product_tags.map((productTag) => productTag.tags.name),
  );

  const features = productSubmitFormSchema.shape.productFeatures.parse(
    product.features,
  );

  const technologies = productSubmitFormSchema.shape.productTechnologies.parse(
    product.product_tech_stacks?.map((techStack) => techStack.tech_stacks.name),
  );

  const thumbnail = productEditFormSchema.shape.productThumbnail.parse(
    product.thumbnail_url,
  );

  const screenshots = productSubmitFormSchema.shape.productScreenshots.parse(
    product.screenshots ?? [],
  );

  return {
    productName: product.name,
    productTagline: product.tagline,
    productWebsite: product.url ?? "",
    productCategory: category,
    productTags: tags,
    productDescription: product.description,
    productFeatures: features,
    productTechnologies: technologies,
    productPricingType: pricingType,
    productThumbnail: thumbnail ?? undefined,
    productScreenshots: screenshots,
  };
};
