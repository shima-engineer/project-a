import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ProductDetailActionBar from "./ProductDetailActionBar";
import type { ProductDetails } from "../queries/getProductDetails";

const mockProductDetails: NonNullable<ProductDetails> = {
  id: "f4d4b284-2711-4a27-8f84-9cc3244bade1",
  user_id: "f3564ed0-9c9d-438f-a8d0-b5b7cd2c876d",
  name: "プロダクト名",
  slug: "cbde6f6a-8069-4e1b-aa7e-4ab8955ae411",
  url: "https://app.diagrams.net/#G1ClCSs-MfNb1mQX_hsxx_DjimC8gzDIut#%7B%22pageId%22%3A%22cUj_3hRiHsSu90HkkzeO%22%7D",
  category_id: "c6dc5231-b9d9-4b8f-a3ed-4c48543e593b",
  tagline: "f",
  description: "d",
  features: "d",
  thumbnail_url:
    "https://anhczlcfohajiljuopqh.supabase.co/storage/v1/object/public/thumbnails/f3564ed0-9c9d-438f-a8d0-b5b7cd2c876d/2f54236e-b810-4594-a43f-59c461a0687e.svg",
  pricing_type: "Free",
  status: "draft",
  upvotes_count: 0,
  comments_count: 0,
  view_count: BigInt(0),
  created_at: new Date("2026-12-03T05:12:14.870Z"),
  updated_at: new Date("2026-12-08T01:44:47.336Z"),
  categories: {
    id: "c6dc5231-b9d9-4b8f-a3ed-4c48543e593b",
    name: "Developer Tools",
    slug: "developer-tools",
    created_at: new Date("2026-11-20T09:29:19.471Z"),
  },
  product_tags: [
    {
      product_id: "f4d4b284-2711-4a27-8f84-9cc3244bade1",
      tag_id: "86a90a4e-a178-4f3d-9f46-8c4ac8893b69",
      tags: {
        id: "86a90a4e-a178-4f3d-9f46-8c4ac8893b69",
        slug: "tag-slug",
        name: "タグ名",
        created_at: new Date("2026-12-03T05:11:52.000Z"),
      },
    },
  ],
  screenshots: [],
  product_tech_stacks: [
    {
      product_id: "f4d4b284-2711-4a27-8f84-9cc3244bade1",
      stack_id: "5b1540bf-3c87-4a8f-a464-53ed39879d81",
      tech_stacks: {
        id: "5b1540bf-3c87-4a8f-a464-53ed39879d81",
        slug: "tech-stack-slug",
        name: "Tech Stack Name",
        created_at: new Date("2026-12-03T05:11:52.000Z"),
      },
    },
  ],
  users: {
    id: "f3564ed0-9c9d-438f-a8d0-b5b7cd2c876d",
    name: "nuneno",
    username: "nuneno",
    avatar_url: null,
    bio: null,
    github_url: null,
    x_url: null,
    created_at: new Date("2026-12-03T05:11:52.000Z"),
    updated_at: new Date("2026-12-03T05:11:56.645Z"),
    website_url: null,
  },
};

describe("ProductDetailActionBar", () => {
  it("投稿者本人の場合、操作メニューボタンが表示される", () => {
    // Arrange
    const isOwner = true;

    // Act
    render(
      <ProductDetailActionBar
        productDetails={mockProductDetails}
        isOwner={isOwner}
        slug={mockProductDetails.slug}
      />,
    );

    // Assert
    expect(
      screen.getByRole("button", {
        name: "プロダクト操作メニュー",
      }),
    ).toBeInTheDocument();
  });
});
