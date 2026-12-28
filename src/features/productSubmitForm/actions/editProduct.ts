"use server";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { productEditFormSchema } from "../schema";
import { getStoragePathFromUrl } from "../../../utils/getStoragePathFromUrl";
import type { z } from "zod";

type ProductEditFormInput = z.input<typeof productEditFormSchema>;

type SubmitProductResult =
  | {
      success: true;
      productId: string;
    }
  | {
      success: false;
      message: string;
    };

export const editProduct = async (
  input: ProductEditFormInput,
  productSlug: string,
): Promise<SubmitProductResult> => {
  try {
    // ========================================
    // 事前準備
    // ========================================

    const supabase = await createClient();

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return {
        success: false,
        message: "ログインが必要です。",
      };
    }

    const result = productEditFormSchema.safeParse(input);

    if (!result.success) {
      return {
        success: false,
        message: "入力内容に不備があります。",
      };
    }

    const data = result.data;

    const existingProduct = await prisma.products.findUnique({
      where: {
        slug: productSlug,
      },
      include: {
        screenshots: true,
      },
    });

    if (!existingProduct || existingProduct.user_id !== user.id) {
      return {
        success: false,
        message: "プロダクトの編集権限がありません。",
      };
    }

    const category = await prisma.categories.findUnique({
      where: {
        name: data.productCategory,
      },
    });

    if (!category) {
      return {
        success: false,
        message: "カテゴリーが見つかりません。",
      };
    }

    // 既存画像URLの検証
    if (
      typeof data.productThumbnail === "string" &&
      data.productThumbnail !== existingProduct.thumbnail_url
    ) {
      return {
        success: false,
        message: "無効なサムネイル画像です。",
      };
    }

    const existingScreenshotUrls = new Set(
      existingProduct.screenshots.map((s) => s.image_url),
    );

    const hasInvalidScreenshot = (data.productScreenshots ?? []).some(
      (screenshot) =>
        typeof screenshot === "string" &&
        !existingScreenshotUrls.has(screenshot),
    );

    if (hasInvalidScreenshot) {
      return {
        success: false,
        message: "無効なスクリーンショットが含まれています。",
      };
    }

    // 画像管理用の変数
    let thumbnailUrl = existingProduct.thumbnail_url;
    let newThumbnailPath: string | null = null;

    const screenshotUrls: string[] = [];
    const newScreenshotPaths: string[] = [];

    try {
      // ========================================
      // フェーズ1：新規画像のアップロード
      // ========================================

      if (data.productThumbnail instanceof File) {
        const extension = data.productThumbnail.name.split(".").pop();

        const path = `${user.id}/${crypto.randomUUID()}.${extension}`;

        const { error } = await supabase.storage
          .from("thumbnails")
          .upload(path, data.productThumbnail, {
            contentType: data.productThumbnail.type,
            upsert: false,
          });

        if (error) {
          throw error;
        }

        newThumbnailPath = path;

        const {
          data: { publicUrl },
        } = supabase.storage.from("thumbnails").getPublicUrl(path);

        thumbnailUrl = publicUrl;
      }

      // スクリーンショットのアップロード
      for (const screenshot of data.productScreenshots ?? []) {
        if (typeof screenshot === "string") {
          screenshotUrls.push(screenshot);
          continue;
        }

        const extension = screenshot.name.split(".").pop();

        const path = `${user.id}/screenshots/${crypto.randomUUID()}.${extension}`;

        const { error } = await supabase.storage
          .from("screenshots")
          .upload(path, screenshot, {
            contentType: screenshot.type,
            upsert: false,
          });

        if (error) {
          throw error;
        }

        newScreenshotPaths.push(path);

        const {
          data: { publicUrl },
        } = supabase.storage.from("screenshots").getPublicUrl(path);

        screenshotUrls.push(publicUrl);
      }

      // ========================================
      // フェーズ2：DBトランザクション
      // ========================================

      await prisma.$transaction(async (tx) => {
        const product = await tx.products.update({
          where: {
            id: existingProduct.id,
            user_id: user.id,
            updated_at: existingProduct.updated_at,
          },
          data: {
            name: data.productName,
            tagline: data.productTagline,
            url: data.productWebsite,
            category_id: category.id,
            description: data.productDescription,
            features: data.productFeatures,
            pricing_type: data.productPricingType,
            thumbnail_url: thumbnailUrl,
          },
        });

        // タグの再登録
        await tx.product_tags.deleteMany({
          where: {
            product_id: product.id,
          },
        });

        for (const tagName of data.productTags) {
          const tag = await tx.tags.upsert({
            where: {
              name: tagName,
            },
            update: {},
            create: {
              name: tagName,
              slug: crypto.randomUUID(),
            },
          });

          await tx.product_tags.create({
            data: {
              product_id: product.id,
              tag_id: tag.id,
            },
          });
        }

        // 技術スタックの再登録
        await tx.product_tech_stacks.deleteMany({
          where: {
            product_id: product.id,
          },
        });

        for (const technology of data.productTechnologies) {
          const techStack = await tx.tech_stacks.upsert({
            where: {
              name: technology,
            },
            update: {},
            create: {
              name: technology,
              slug: crypto.randomUUID(),
            },
          });

          await tx.product_tech_stacks.create({
            data: {
              product_id: product.id,
              stack_id: techStack.id,
            },
          });
        }

        // スクリーンショットの再登録
        await tx.screenshots.deleteMany({
          where: {
            product_id: product.id,
          },
        });

        await tx.screenshots.createMany({
          data: screenshotUrls.map((imageUrl, index) => ({
            product_id: product.id,
            image_url: imageUrl,
            sort_order: index,
          })),
        });
      });
    } catch (error) {
      // ========================================
      // アップロード・DB更新失敗時の後始末
      // ========================================

      console.error("プロダクト編集エラー:", error);

      if (newThumbnailPath) {
        try {
          const { error } = await supabase.storage
            .from("thumbnails")
            .remove([newThumbnailPath]);

          if (error) {
            console.error("新規サムネイル削除エラー:", error);
          }
        } catch (error) {
          console.error("新規サムネイル削除エラー:", error);
        }
      }

      if (newScreenshotPaths.length > 0) {
        try {
          const { error } = await supabase.storage
            .from("screenshots")
            .remove(newScreenshotPaths);

          if (error) {
            console.error("新規スクリーンショット削除エラー:", error);
          }
        } catch (error) {
          console.error("新規スクリーンショット削除エラー:", error);
        }
      }

      return {
        success: false,
        message: "プロダクトの編集に失敗しました。",
      };
    }

    // ========================================
    // フェーズ3：不要になった既存画像の削除
    // ========================================

    // ここに到達した時点でDB更新は成功している

    try {
      // 旧サムネイルの削除
      if (newThumbnailPath && existingProduct.thumbnail_url) {
        const existingThumbnailPath = getStoragePathFromUrl(
          existingProduct.thumbnail_url,
          "thumbnails",
        );

        const { error } = await supabase.storage
          .from("thumbnails")
          .remove([existingThumbnailPath]);

        if (error) {
          console.error("既存サムネイル削除エラー:", error);
        }
      }
    } catch (error) {
      console.error("既存サムネイル削除エラー:", error);
    }

    try {
      // 削除されたスクリーンショットの取得
      const deletedScreenshotPaths = existingProduct.screenshots
        .filter((s) => !screenshotUrls.includes(s.image_url))
        .map((s) => getStoragePathFromUrl(s.image_url, "screenshots"));

      if (deletedScreenshotPaths.length > 0) {
        const { error } = await supabase.storage
          .from("screenshots")
          .remove(deletedScreenshotPaths);

        if (error) {
          console.error("既存スクリーンショット削除エラー:", error);
        }
      }
    } catch (error) {
      console.error("既存スクリーンショット削除エラー:", error);
    }

    return {
      success: true,
      productId: existingProduct.id,
    };
  } catch (error) {
    console.error("予期しないプロダクト編集エラー:", error);

    return {
      success: false,
      message: "プロダクトの編集に失敗しました。",
    };
  }
};
