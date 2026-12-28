"use server";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { getStoragePathFromUrl } from "../../../utils/getStoragePathFromUrl";

export const deleteProduct = async (productSlug: string) => {
  try {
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

    const product = await prisma.products.findUnique({
      where: {
        slug: productSlug,
      },
      include: {
        screenshots: true,
      },
    });

    if (!product) {
      return {
        success: false,
        message: "プロダクトが見つかりません。",
      };
    }

    const productUserId = product.user_id;

    if (user.id !== productUserId) {
      return {
        success: false,
        message: "権限がありません。",
      };
    }

    const thumbnailPath = getStoragePathFromUrl(
      product.thumbnail_url,
      "thumbnails",
    );

    // スクリーンショットの削除
    const screenshotPaths = product.screenshots.map((s) =>
      getStoragePathFromUrl(s.image_url, "screenshots"),
    );

    // プロダクトの削除
    await prisma.products.delete({
      where: {
        slug: productSlug,
        user_id: user.id,
      },
    });

    try {
      // サムネイル画像の削除
      const { error: thumbnailDeleteError } = await supabase.storage
        .from("thumbnails")
        .remove([thumbnailPath]);

      if (thumbnailDeleteError) {
        console.error("サムネイル削除エラー:", {
          productSlug,
          bucket: "thumbnails",
          path: thumbnailPath,
          error: thumbnailDeleteError,
        });
      }
    } catch (error) {
      console.error("サムネイル削除エラー:", error);
    }

    try {
      if (screenshotPaths.length > 0) {
        const { error: screenshotDeleteError } = await supabase.storage
          .from("screenshots")
          .remove(screenshotPaths);

        if (screenshotDeleteError) {
          console.error("スクリーンショット削除エラー:", {
            productSlug,
            bucket: "screenshots",
            paths: screenshotPaths,
            error: screenshotDeleteError,
          });
        }
      }
    } catch (error) {
      console.error("スクリーンショット削除エラー:", error);
    }

    return {
      success: true,
      message: "削除に成功しました。",
    };
  } catch (error) {
    console.error("削除エラー:", error);
    return {
      success: false,
      message: "削除に失敗しました。",
    };
  }
};
