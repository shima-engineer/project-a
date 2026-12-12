import { test, expect } from "@playwright/test";

const slug = "caae67d6-355d-4e46-8f46-e69d6066df63";
const productUrl = `http://localhost:3000/products/${slug}`;
const editUrl = `${productUrl}/edit`;

test.beforeEach(async ({ page }) => {
  await page.goto(productUrl);

  await expect(
    page.getByRole("button", { name: "プロダクト操作メニュー" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "プロダクト操作メニュー" }).click();

  await page.getByText("プロダクトを編集").click();

  await expect(page).toHaveURL(editUrl);
});

test("編集して保存できる", async ({ page }) => {
  const newProductName = `変更後のプロダクト名-${Date.now()}`;

  await page
    .getByRole("textbox", { name: "プロダクト名 *" })
    .fill(newProductName);

  await page
    .getByRole("main")
    .getByRole("button", { name: "変更を保存" })
    .click();

  await expect(page).toHaveURL(productUrl);

  await expect(
    page.getByText("プロダクトを更新しました").first(),
  ).toBeVisible();

  await expect(page.getByText(newProductName, { exact: true })).toBeVisible();
});

test("キャンセル後に編集を続けられる", async ({ page }) => {
  const newProductName = `変更後のプロダクト名-${Date.now()}`;

  const productNameInput = page.getByRole("textbox", {
    name: "プロダクト名 *",
  });

  await productNameInput.fill(newProductName);

  await page.getByRole("button", { name: "キャンセル", exact: true }).click();

  const dialog = page.getByRole("dialog");

  await expect(dialog).toBeVisible();

  await dialog.getByRole("button", { name: "編集を続ける" }).click();

  await expect(dialog).not.toBeVisible();

  await expect(page).toHaveURL(editUrl);

  await expect(productNameInput).toHaveValue(newProductName);

  await expect(page.getByRole("button", { name: "変更を保存" })).toBeEnabled();

  // 引き続き編集できることを確認
  const anotherProductName = `再編集-${Date.now()}`;

  await productNameInput.fill(anotherProductName);

  await expect(productNameInput).toHaveValue(anotherProductName);
});

test("編集内容を破棄できる", async ({ page }) => {
  const productNameInput = page.getByRole("textbox", {
    name: "プロダクト名 *",
  });

  const originalProductName = await productNameInput.inputValue();
  const newProductName = `変更後のプロダクト名-${Date.now()}`;

  await productNameInput.fill(newProductName);

  await page.getByRole("button", { name: "キャンセル", exact: true }).click();

  const dialog = page.getByRole("dialog");

  await expect(dialog).toBeVisible();

  await dialog.getByRole("button", { name: "変更を破棄" }).click();

  await expect(page).toHaveURL(productUrl);

  await expect(
    page.getByText(originalProductName, { exact: true }),
  ).toBeVisible();

  await expect(
    page.getByText(newProductName, { exact: true }),
  ).not.toBeVisible();
});

test("変更なしでキャンセルできる", async ({ page }) => {
  await expect(page.getByRole("dialog")).not.toBeVisible();

  await page.getByRole("link", { name: "キャンセル", exact: true }).click();

  await expect(page).toHaveURL(productUrl);

  await expect(page.getByRole("dialog")).not.toBeVisible();
});
