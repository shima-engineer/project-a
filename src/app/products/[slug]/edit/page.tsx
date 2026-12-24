import ProductFormPage from "@/features/productSubmitForm/components/ProductFormPage";
import { getProductBySlug } from "@/features/productDetail/queries/getProductDetails";
import { getCurrentUser } from "@/features/auth/queries/getCurrentUser";
import { redirect, notFound } from "next/navigation";

const page = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;
  const currentUser = await getCurrentUser();
  const currentUserId = currentUser?.id;

  const productDetails = await getProductBySlug(slug);
  const productOwnerId = productDetails?.users.id;

  if (!productDetails) {
    notFound();
  }

  if (!currentUserId || !productOwnerId) {
    redirect(`/`);
  }

  if (currentUserId !== productOwnerId) {
    redirect(`/`);
  }

  return <ProductFormPage mode={"edit"} productDetails={productDetails} />;
};

export default page;
