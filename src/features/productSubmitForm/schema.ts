import { z } from "zod";
import {
  PRODUCT_CATEGORIES,
  PRODUCT_NAME_MAX_LENGTH,
  PRODUCT_TAGLINE_MAX_LENGTH,
  PRODUCT_DESCRIPTION_MAX_LENGTH,
  PRODUCT_FEATURES_MAX_LENGTH,
  PRODUCT_TECHNOLOGY_MAX_LENGTH,
  PRICING_PLAN_VALUES,
  MAX_THUMBNAIL_SIZE_BYTES,
  MAX_THUMBNAIL_SIZE_MB,
  MAX_SCREENSHOT_SIZE_BYTES,
  MAX_SCREENSHOT_COUNT,
  MAX_SCREENSHOT_SIZE_MB,
  PRODUCT_TAGS_MAX_LENGTH,
  PRODUCT_TAGS_MAX_COUNT,
  PRODUCT_TECHNOLOGIES_MAX_COUNT,
} from "./constants";

const thumbnailFileSchema = z
  .file({
    error: "プロダクトのサムネイル画像をアップロードしてください。",
  })
  .max(MAX_THUMBNAIL_SIZE_BYTES, {
    error: `サムネイル画像は${MAX_THUMBNAIL_SIZE_MB}MB以下にしてください。`,
  })
  .mime(["image/png", "image/jpeg", "image/svg+xml"], {
    error: "サムネイル画像はPNG、JPG、SVG形式でアップロードしてください。",
  });

const screenshotFileSchema = z
  .file({
    error: "プロダクトのスクリーンショット画像をアップロードしてください。",
  })
  .max(MAX_SCREENSHOT_SIZE_BYTES, {
    error: `スクリーンショット画像は${MAX_SCREENSHOT_SIZE_MB}MB以下にしてください。`,
  })
  .mime(["image/png", "image/jpeg", "image/svg+xml"], {
    error:
      "スクリーンショット画像はPNG、JPG、SVG形式でアップロードしてください。",
  });

export const productSubmitFormSchema = z.object({
  productName: z
    .string()
    .trim()
    .min(1, { message: "プロダクト名は必須です。" })
    .max(PRODUCT_NAME_MAX_LENGTH, {
      message: `${PRODUCT_NAME_MAX_LENGTH}文字以内で入力してください。`,
    }),
  productTagline: z
    .string()
    .trim()
    .min(1, { message: "タグラインは必須です。" })
    .max(PRODUCT_TAGLINE_MAX_LENGTH, {
      message: `${PRODUCT_TAGLINE_MAX_LENGTH}文字以内で入力してください。`,
    }),
  // z.url()ではtrim()をチェーンできないため、先に文字列としてtrimする
  // See: https://github.com/colinhacks/zod/issues/4642
  productWebsite: z
    .string()
    .trim()
    .check(
      z
        .url({
          protocol: /^https?$/,
          hostname: z.regexes.domain,
          error: "有効なURLを入力してください。",
        })
        .min(1, { message: "プロダクトURLを入力してください。" }),
    ),
  // React Hook FormのdefaultValueでは未選択状態を""で表現するため、
  // 入力型では""を許可する。
  // ただし送信後の値には""を残したくないため、pipeで有効なカテゴリーのみに絞る。
  productCategory: z.pipe(
    z.union([z.literal(""), z.enum(PRODUCT_CATEGORIES)]),
    z.enum(PRODUCT_CATEGORIES, {
      error: "カテゴリーを選択してください。",
    }),
  ),
  productTags: z
    .array(
      z
        .string()
        .trim()
        .min(1, { message: "タグを入力してください。" })
        .max(PRODUCT_TAGS_MAX_LENGTH, {
          message: `タグは${PRODUCT_TAGS_MAX_LENGTH}文字以内で入力してください。`,
        }),
    )
    .min(1, { message: "タグを1つ以上追加してください。" })
    .max(PRODUCT_TAGS_MAX_COUNT, {
      message: `タグは最大${PRODUCT_TAGS_MAX_COUNT}つまでです。`,
    }),
  productDescription: z
    .string()
    .trim()
    .min(1, { message: "プロダクトの説明は必須です。" })
    .max(PRODUCT_DESCRIPTION_MAX_LENGTH, {
      message: `${PRODUCT_DESCRIPTION_MAX_LENGTH}文字以内で入力してください。`,
    }),
  productFeatures: z
    .string()
    .trim()
    .min(1, { message: "主な機能は必須です。" })
    .max(PRODUCT_FEATURES_MAX_LENGTH, {
      message: `${PRODUCT_FEATURES_MAX_LENGTH}文字以内で入力してください。`,
    }),
  productTechnologies: z
    .array(
      z
        .string()
        .trim()
        .min(1, { message: "技術スタックを入力してください。" })
        .max(PRODUCT_TECHNOLOGY_MAX_LENGTH, {
          message: `技術スタックは${PRODUCT_TECHNOLOGY_MAX_LENGTH}文字以内で入力してください。`,
        }),
    )
    .min(1, { message: "技術スタックを1つ以上追加してください。" })
    .max(PRODUCT_TECHNOLOGIES_MAX_COUNT, {
      message: `技術スタックは最大${PRODUCT_TECHNOLOGIES_MAX_COUNT}つまでです。`,
    }),
  productPricingType: z.pipe(
    z.union([z.literal(""), z.enum(PRICING_PLAN_VALUES)]),
    z.enum(PRICING_PLAN_VALUES, {
      error: "料金タイプを選択してください。",
    }),
  ),
  productThumbnail: thumbnailFileSchema,
  productScreenshots: z
    .array(screenshotFileSchema)
    .max(MAX_SCREENSHOT_COUNT, {
      message: `スクリーンショットは最大${MAX_SCREENSHOT_COUNT}枚までです。`,
    })
    .optional(),
});

export const productEditFormSchema = productSubmitFormSchema.extend({
  productThumbnail: z.union([thumbnailFileSchema, z.url()]),
  productScreenshots: z
    .array(z.union([screenshotFileSchema, z.url()]))
    .max(MAX_SCREENSHOT_COUNT, {
      message: `スクリーンショットは最大${MAX_SCREENSHOT_COUNT}枚までです。`,
    })
    .optional(),
});

export type ProductSubmitFormInput = z.input<typeof productSubmitFormSchema>;

export type ProductSubmitFormValues = z.output<typeof productSubmitFormSchema>;

export type ProductEditFormInput = z.input<typeof productEditFormSchema>;

export type ProductEditFormValues = z.output<typeof productEditFormSchema>;

export type ProductFormInput = z.input<typeof productEditFormSchema>;

export type ProductFormValues = z.output<typeof productEditFormSchema>;
