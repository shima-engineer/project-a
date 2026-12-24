import { render, screen } from "@testing-library/react";
import ProductSubmitForm from "./ProductSubmitForm";
import { expect, describe, it, vi } from "vitest";
import { logRoles } from "@testing-library/react";
import type { ProductEditFormInput } from "../schema";
import ProductSubmitFormProvider from "./ProductSubmitFormProvider";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

const defaultValues = {
  productName: "プロダクト名",
  productTagline: "タグライン",
  productWebsite: "https://devtoolspro.dev",
  productCategory: "AIツール",
  productTags: ["タグ1"],
  productDescription: "説明",
  productFeatures: "機能",
  productTechnologies: ["Next.js"],
  productPricingType: "Free",
  productThumbnail:
    "https://anhczlcfohajiljuopqh.supabase.co/storage/v1/object/public/thumbnails/339d9685-b836-4802-b41c-22d0df440c3f/e73df861-418a-45b7-b2c8-45eadeebd492.png",
  productScreenshots: [
    "https://anhczlcfohajiljuopqh.supabase.co/storage/v1/object/public/screenshots/339d9685-b836-4802-b41c-22d0df440c3f/screenshots/5bf482f7-9d48-4be0-83ed-747814362af8.png",
  ],
} satisfies ProductEditFormInput;

describe("ProductSubmitFormProvider", () => {
  it("編集モード時、初期値が表示される", () => {
    // Arrange
    const { container } = render(
      <ProductSubmitFormProvider mode="edit" defaultValues={defaultValues}>
        <ProductSubmitForm mode="edit" productSlug="dummy-slug" />
      </ProductSubmitFormProvider>,
    );

    logRoles(container);
    // Act
    // Assert
    expect(screen.getByRole("textbox", { name: "プロダクト名*" })).toHaveValue(
      defaultValues.productName,
    );

    expect(
      screen.getByRole("textbox", {
        name: "タグライン* 60文字以内、プロダクトを一言で。",
      }),
    ).toHaveValue(defaultValues.productTagline);

    expect(screen.getByRole("textbox", { name: "WebサイトURL*" })).toHaveValue(
      defaultValues.productWebsite,
    );

    expect(screen.getByRole("combobox", { name: "カテゴリー*" })).toHaveValue(
      defaultValues.productCategory,
    );

    defaultValues.productTags.forEach((tag) => {
      expect(screen.getByText(tag)).toBeInTheDocument();
    });

    expect(screen.getByRole("textbox", { name: "説明*" })).toHaveValue(
      defaultValues.productDescription,
    );

    expect(screen.getByRole("textbox", { name: "主な機能" })).toHaveValue(
      defaultValues.productFeatures,
    );

    defaultValues.productTechnologies.forEach((technology) => {
      expect(screen.getByText(technology)).toBeInTheDocument();
    });

    expect(
      screen.getByRole("radio", {
        name: defaultValues.productPricingType,
      }),
    ).toBeChecked();

    if (typeof defaultValues.productThumbnail === "string") {
      expect(
        screen.getByRole("img", { name: "Product Thumbnail" }),
      ).toHaveAttribute(
        "src",
        expect.stringContaining(
          encodeURIComponent(defaultValues.productThumbnail),
        ),
      );
    }

    const screenshots = screen.getAllByRole("img", {
      name: "Product Screenshot",
    });

    expect(screenshots).toHaveLength(defaultValues.productScreenshots.length);

    defaultValues.productScreenshots.forEach((screenshot, index) => {
      expect(screenshots[index]).toHaveAttribute(
        "src",
        expect.stringContaining(encodeURIComponent(screenshot)),
      );
    });
  });
});
