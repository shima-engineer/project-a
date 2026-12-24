import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Page from "./page";
import { getCurrentUser } from "@/features/auth/queries/getCurrentUser";
import { getProductBySlug } from "@/features/productDetail/queries/getProductDetails";
import { redirect, notFound } from "next/navigation";

vi.mock("next/navigation");
vi.mock("@/features/auth/queries/getCurrentUser");
vi.mock("@/features/productDetail/queries/getProductDetails");
vi.mock("@/features/productSubmitForm/components/ProductFormPage", () => ({
  default: ({ mode }: { mode: string }) => (
    <div>{mode === "edit" ? "編集フォーム" : "投稿フォーム"}</div>
  ),
}));

describe("ProductEditPage", () => {
  it("ログインユーザーとプロダクト投稿者が一致している場合は、編集ページを表示", async () => {
    // Arrange
    const currentUserId = "testId";
    const productOwnerId = "testId";

    vi.mocked(getCurrentUser, { partial: true }).mockResolvedValue({
      id: currentUserId,
    });
    vi.mocked(getProductBySlug, {
      partial: true,
      deep: true,
    }).mockResolvedValue({
      users: { id: productOwnerId },
    });

    // Act
    const result = await Page({
      params: Promise.resolve({ slug: "mock-slug" }),
    });

    render(result);
    // Assert
    expect(screen.getByText("編集フォーム")).toBeInTheDocument();
  });

  it("ログインユーザーとプロダクト投稿者が一致しない場合、トップページにリダイレクトする", async () => {
    // Arrange
    const currentUserId = "testId";
    const productOwnerId = "differentId";

    vi.mocked(getCurrentUser, { partial: true }).mockResolvedValue({
      id: currentUserId,
    });
    vi.mocked(getProductBySlug, {
      partial: true,
      deep: true,
    }).mockResolvedValue({
      users: { id: productOwnerId },
    });
    vi.mocked(redirect).mockImplementation(() => {
      throw new Error("REDIRECT");
    });

    // Act & Assert
    await expect(
      Page({
        params: Promise.resolve({ slug: "mock-slug" }),
      }),
    ).rejects.toThrow("REDIRECT");

    expect(redirect).toHaveBeenCalledWith("/");
  });

  it("未ログインの場合、トップページにリダイレクトする", async () => {
    // Arrange
    const currentUserId = null;
    const productOwnerId = "differentId";

    vi.mocked(getCurrentUser, { partial: true }).mockResolvedValue(
      currentUserId,
    );
    vi.mocked(getProductBySlug, {
      partial: true,
      deep: true,
    }).mockResolvedValue({
      users: { id: productOwnerId },
    });
    vi.mocked(redirect).mockImplementation(() => {
      throw new Error("REDIRECT");
    });

    // Act & Assert
    await expect(
      Page({
        params: Promise.resolve({ slug: "mock-slug" }),
      }),
    ).rejects.toThrow("REDIRECT");

    expect(redirect).toHaveBeenCalledWith("/");
  });

  it("プロダクトが存在しない場合、notFoundを表示する", async () => {
    // Arrange
    const currentUserId = "testId";

    vi.mocked(getCurrentUser, { partial: true }).mockResolvedValue({
      id: currentUserId,
    });
    vi.mocked(getProductBySlug, {
      partial: true,
      deep: true,
    }).mockResolvedValue(null);
    vi.mocked(notFound).mockImplementation(() => {
      throw new Error("NOT_FOUND");
    });

    // Act & Assert
    await expect(
      Page({
        params: Promise.resolve({ slug: "mock-slug" }),
      }),
    ).rejects.toThrow("NOT_FOUND");

    expect(notFound).toHaveBeenCalledOnce();
  });
});
