import { describe, expect, it, vi } from "vitest";
import { editProduct } from "./editProduct";
import { prisma } from "@/lib/prisma";
import { productEditFormSchema } from "../schema";
import type { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { beforeEach, afterEach } from "vitest";

type ProductEditFormInput = z.input<typeof productEditFormSchema>;

const upload = vi.fn();
const remove = vi.fn();

vi.mock("@/lib/supabase/server");

describe("editProduct", () => {
  const userId = "339d9685-b836-4802-b41c-22d0df440c3f";
  const productSlug = "test-slug";
  let createdProductId: string | undefined;
  const existingThumbnailUrl = `https://example.supabase.co/storage/v1/object/public/thumbnails/${userId}/thumbnail.png`;
  const existingScreenshotUrls = [
    `https://example.supabase.co/storage/v1/object/public/screenshots/${userId}/screenshot-1.png`,
    `https://example.supabase.co/storage/v1/object/public/screenshots/${userId}/screenshot-2.png`,
  ];

  beforeEach(async () => {
    // 編集前のテストデータをDBに作成
    vi.clearAllMocks();

    createdProductId = undefined;

    const category = await prisma.categories.findFirstOrThrow({
      where: {
        name: "Developer Tools",
      },
    });

    const user = await prisma.public_users.findUnique({
  where: {
    id: userId,
  },
});


console.log("対象ユーザーID:", userId);
console.log("対象ユーザー:", user);

console.log(
  "登録済みユーザー一覧:",
  await prisma.public_users.findMany({
    select: {
      id: true,
    },
  }),
);

console.log({ userId, user });

    const product = await prisma.products.create({
      data: {
        user_id: userId,
        slug: productSlug,
        name: "name",
        tagline: "test-tagline",
        url: "https://example.com",
        category_id: category.id,
        description: "description",
        features: "主な機能の説明",
        pricing_type: "Free",
        thumbnail_url: existingThumbnailUrl,
        screenshots: {
          create: [
            {
              image_url: existingScreenshotUrls[0],
            },
            {
              image_url: existingScreenshotUrls[1],
            },
          ],
        },
      },
    });

    createdProductId = product.id;
  });

  afterEach(async () => {
    // テストデータをDBから削除
    if (!createdProductId) return;
    await prisma.products.deleteMany({
      where: {
        id: createdProductId,
      },
    });
  });

  it("変更を保存したときに正常に値が保存される", async () => {
    // Arrange
    const input: ProductEditFormInput = {
      productName: "ProductJP",
      productTagline: "日本のプロダクトを発見しよう",
      productWebsite: "https://example.com",
      productCategory: "AIツール",
      productTags: ["タグ1", "タグ2"],
      productDescription: "これはプロダクトの説明です。",
      productFeatures: "主な機能の説明",
      productTechnologies: ["技術1", "技術2"],
      productPricingType: "Free",
      productThumbnail: existingThumbnailUrl,
      productScreenshots: existingScreenshotUrls,
    };

    const productBeforeEdit = await prisma.products.findUniqueOrThrow({
      where: {
        slug: productSlug,
      },
      select: {
        id: true,
        user_id: true,
      },
    });

    vi.mocked(createClient, {
      partial: true,
      deep: true,
    }).mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: productBeforeEdit.user_id } },
          error: null,
        }),
      },
    });

    // Act
    const result = await editProduct(input, productSlug);

    const productAfterEdit = await prisma.products.findUniqueOrThrow({
      where: {
        slug: productSlug,
      },
      include: {
        categories: true,
        product_tags: {
          include: {
            tags: true,
          },
        },
        screenshots: true,
        product_tech_stacks: {
          include: {
            tech_stacks: true,
          },
        },
        users: true,
      },
    });

    // Assert
    expect(result).toEqual({ success: true, productId: productBeforeEdit?.id });

    expect(productAfterEdit?.name).toBe(input.productName);
    expect(productAfterEdit?.tagline).toBe(input.productTagline);
    expect(productAfterEdit?.url).toBe(input.productWebsite);
    expect(productAfterEdit?.description).toBe(input.productDescription);
    expect(productAfterEdit?.features).toBe(input.productFeatures);
    expect(productAfterEdit?.pricing_type).toBe(input.productPricingType);
    expect(productAfterEdit?.categories.name).toBe(input.productCategory);
    expect(
      productAfterEdit.product_tags.map((pt) => pt.tags.name).sort(),
    ).toEqual([...input.productTags].sort());
    expect(
      productAfterEdit.product_tech_stacks
        .map((pt) => pt.tech_stacks.name)
        .sort(),
    ).toEqual([...input.productTechnologies].sort());
    expect(productAfterEdit?.thumbnail_url).toBe(input.productThumbnail);
    expect(productAfterEdit?.screenshots.map((s) => s.image_url)).toEqual(
      input.productScreenshots,
    );
  });

  it("既存画像を変更せずに保存できる", async () => {
    // Arrange
    const input: ProductEditFormInput = {
      productName: "ProductJP",
      productTagline: "日本のプロダクトを発見しよう",
      productWebsite: "https://example.com",
      productCategory: "AIツール",
      productTags: ["タグ1", "タグ2"],
      productDescription: "これはプロダクトの説明です。",
      productFeatures: "主な機能の説明",
      productTechnologies: ["技術1", "技術2"],
      productPricingType: "Free",
      productThumbnail: existingThumbnailUrl,
      productScreenshots: existingScreenshotUrls,
    };

    const productBeforeEdit = await prisma.products.findUniqueOrThrow({
      where: {
        slug: productSlug,
      },
      select: {
        id: true,
        user_id: true,
      },
    });

    vi.mocked(createClient, {
      partial: true,
      deep: true,
    }).mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: productBeforeEdit.user_id } },
          error: null,
        }),
      },
      storage: {
        from: vi.fn().mockReturnValue({
          upload,
          remove,
        }),
      },
    });

    // Act
    const result = await editProduct(input, productSlug);

    const productAfterEdit = await prisma.products.findUniqueOrThrow({
      where: {
        slug: productSlug,
      },
      include: {
        screenshots: true,
      },
    });

    // Assert
    expect(result).toEqual({ success: true, productId: productBeforeEdit?.id });

    expect(productAfterEdit?.thumbnail_url).toBe(input.productThumbnail);
    expect(productAfterEdit?.screenshots.map((s) => s.image_url)).toEqual(
      input.productScreenshots,
    );
    expect(upload).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();
  });

  it("サムネイルの差し替えができる", async () => {
    // Arrange
    const input: ProductEditFormInput = {
      productName: "ProductJP",
      productTagline: "日本のプロダクトを発見しよう",
      productWebsite: "https://example.com",
      productCategory: "AIツール",
      productTags: ["タグ1", "タグ2"],
      productDescription: "これはプロダクトの説明です。",
      productFeatures: "主な機能の説明",
      productTechnologies: ["技術1", "技術2"],
      productPricingType: "Free",
      productThumbnail: new File(["test-image"], "new_thumbnail.png", {
        type: "image/png",
      }),
      productScreenshots: existingScreenshotUrls,
    };

    const productBeforeEdit = await prisma.products.findUniqueOrThrow({
      where: {
        slug: productSlug,
      },
      select: {
        id: true,
        user_id: true,
        thumbnail_url: true,
      },
    });

    const newThumbnailUrl = "https://example.com/new_thumbnail.png";

    upload.mockResolvedValue({
      data: { path: "new_thumbnail.png" },
      error: null,
    });

    remove.mockResolvedValue({
      data: [],
      error: null,
    });

    vi.mocked(createClient, {
      partial: true,
      deep: true,
    }).mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: productBeforeEdit.user_id } },
          error: null,
        }),
      },
      storage: {
        from: vi.fn().mockReturnValue({
          upload,
          remove,
          getPublicUrl: vi.fn().mockReturnValue({
            data: {
              publicUrl: newThumbnailUrl,
            },
          }),
        }),
      },
    });

    // Act
    const result = await editProduct(input, productSlug);

    const productAfterEdit = await prisma.products.findUniqueOrThrow({
      where: {
        slug: productSlug,
      },
    });

    // Assert
    expect(result).toEqual({ success: true, productId: productBeforeEdit?.id });

    expect(productAfterEdit?.thumbnail_url).toBe(newThumbnailUrl);

    expect(upload).toHaveBeenCalledTimes(1);
    expect(remove).toHaveBeenCalledTimes(1);
    expect(upload.mock.calls[0][1]).toBe(input.productThumbnail);
    expect(remove).toHaveBeenCalledWith([`${userId}/thumbnail.png`]);
  });

  it("スクリーンショットの追加・削除ができる", async () => {
    // Arrange
    const input: ProductEditFormInput = {
      productName: "ProductJP",
      productTagline: "日本のプロダクトを発見しよう",
      productWebsite: "https://example.com",
      productCategory: "AIツール",
      productTags: ["タグ1", "タグ2"],
      productDescription: "これはプロダクトの説明です。",
      productFeatures: "主な機能の説明",
      productTechnologies: ["技術1", "技術2"],
      productPricingType: "Free",
      productThumbnail: existingThumbnailUrl,
      productScreenshots: [
        existingScreenshotUrls[0],
        new File(["test-image"], "screenshot-3.png", {
          type: "image/png",
        }),
      ],
    };

    const productBeforeEdit = await prisma.products.findUniqueOrThrow({
      where: {
        slug: productSlug,
      },
      select: {
        id: true,
        user_id: true,
        thumbnail_url: true,
      },
    });

    const newScreenshotUrl = `https://example.supabase.co/storage/v1/object/public/screenshots/${userId}/screenshot-3.png`;

    upload.mockResolvedValue({
      data: { path: "screenshot-3.png" },
      error: null,
    });

    remove.mockResolvedValue({
      data: [],
      error: null,
    });

    vi.mocked(createClient, {
      partial: true,
      deep: true,
    }).mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: productBeforeEdit.user_id } },
          error: null,
        }),
      },
      storage: {
        from: vi.fn().mockReturnValue({
          upload,
          remove,
          getPublicUrl: vi.fn().mockReturnValue({
            data: {
              publicUrl: newScreenshotUrl,
            },
          }),
        }),
      },
    });

    // Act
    const result = await editProduct(input, productSlug);

    const productAfterEdit = await prisma.products.findUniqueOrThrow({
      where: {
        slug: productSlug,
      },
      include: {
        screenshots: true,
      },
    });

    // Assert
    expect(result).toEqual({ success: true, productId: productBeforeEdit?.id });

    expect(productAfterEdit?.screenshots.map((s) => s.image_url)).toEqual([
      existingScreenshotUrls[0],
      newScreenshotUrl,
    ]);

    expect(upload).toHaveBeenCalledTimes(1);
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it("投稿者以外が更新処理を実行できない", async () => {
    // Arrange
    const input: ProductEditFormInput = {
      productName: "ProductJP",
      productTagline: "日本のプロダクトを発見しよう",
      productWebsite: "https://example.com",
      productCategory: "AIツール",
      productTags: ["タグ1", "タグ2"],
      productDescription: "これはプロダクトの説明です。",
      productFeatures: "主な機能の説明",
      productTechnologies: ["技術1", "技術2"],
      productPricingType: "Free",
      productThumbnail: new File(["test-image"], "new_thumbnail.png", {
        type: "image/png",
      }),
      productScreenshots: [...existingScreenshotUrls],
    };

    const productBeforeEdit = await prisma.products.findUniqueOrThrow({
      where: {
        slug: productSlug,
      },
      include: {
        screenshots: true,
        product_tags: true,
        product_tech_stacks: true,
      },
    });

    const anotherUserId = "00000000-0000-4000-8000-000000000001";

    vi.mocked(createClient, {
      partial: true,
      deep: true,
    }).mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: anotherUserId } },
          error: null,
        }),
      },
      storage: {
        from: vi.fn().mockReturnValue({
          upload,
          remove,
        }),
      },
    });

    // Act
    const result = await editProduct(input, productSlug);

    const productAfterEdit = await prisma.products.findUniqueOrThrow({
      where: {
        slug: productSlug,
      },
      include: {
        screenshots: true,
        product_tags: true,
        product_tech_stacks: true,
      },
    });

    // Assert
    expect(result.success).toBe(false);

    expect(productAfterEdit).toEqual(productBeforeEdit);

    expect(upload).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();
  });

  it("DB更新失敗時に既存画像が維持される", async () => {
    // Arrange
    const input: ProductEditFormInput = {
      productName: "ProductJP",
      productTagline: "日本のプロダクトを発見しよう",
      productWebsite: "https://example.com",
      productCategory: "AIツール",
      productTags: ["タグ1", "タグ2"],
      productDescription: "これはプロダクトの説明です。",
      productFeatures: "主な機能の説明",
      productTechnologies: ["技術1", "技術2"],
      productPricingType: "Free",
      productThumbnail: new File(["test-image"], "new_thumbnail.png", {
        type: "image/png",
      }),
      productScreenshots: [existingScreenshotUrls[0]],
    };

    const productBeforeEdit = await prisma.products.findUniqueOrThrow({
      where: {
        slug: productSlug,
      },
      include: {
        screenshots: true,
      },
    });

    const newThumbnailPath = `${userId}/new_thumbnail.png`;
    const newThumbnailUrl = `https://example.supabase.co/storage/v1/object/public/thumbnails/${newThumbnailPath}`;

    upload.mockResolvedValue({
      data: { path: newThumbnailPath },
      error: null,
    });

    remove.mockResolvedValue({
      data: [],
      error: null,
    });

    vi.mocked(createClient, {
      partial: true,
      deep: true,
    }).mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: productBeforeEdit.user_id } },
          error: null,
        }),
      },
      storage: {
        from: vi.fn().mockReturnValue({
          upload,
          remove,
          getPublicUrl: vi.fn().mockReturnValue({
            data: {
              publicUrl: newThumbnailUrl,
            },
          }),
        }),
      },
    });

    // DB更新を意図的に失敗させる
    const transactionSpy = vi
      .spyOn(prisma, "$transaction")
      .mockRejectedValueOnce(new Error("DB更新エラー"));

    try {
      // Act
      const result = await editProduct(input, productSlug);

      const productAfterEdit = await prisma.products.findUniqueOrThrow({
        where: {
          slug: productSlug,
        },
        include: {
          screenshots: true,
        },
      });

      // Assert
      expect(result).toEqual({
        success: false,
        message: "プロダクトの編集に失敗しました。",
      });

      expect(transactionSpy).toHaveBeenCalledTimes(1);
      expect(upload).toHaveBeenCalledTimes(1);

      // 既存サムネイルが維持される
      expect(productAfterEdit.thumbnail_url).toBe(
        productBeforeEdit.thumbnail_url,
      );

      // 既存スクリーンショットが維持される
      expect(
        productAfterEdit.screenshots.map((s) => s.image_url).sort(),
      ).toEqual(productBeforeEdit.screenshots.map((s) => s.image_url).sort());

      // 既存画像が削除対象に含まれない
      const removedPaths = remove.mock.calls.flatMap(([paths]) => paths);

      expect(removedPaths).not.toContain(`${userId}/thumbnail.png`);

      expect(removedPaths).not.toContain(`${userId}/screenshot-1.png`);

      expect(removedPaths).not.toContain(`${userId}/screenshot-2.png`);

      // アップロードした新規画像は削除される
      const uploadedPath = upload.mock.calls[0][0];

      expect(remove).toHaveBeenCalledTimes(1);
      expect(remove).toHaveBeenCalledWith([uploadedPath]);
    } finally {
      transactionSpy.mockRestore();
    }
  });
});
