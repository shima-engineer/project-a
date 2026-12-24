import { render, screen, fireEvent } from "@testing-library/react";
import SubmitActionBar from "./SubmitActionBar";
import { expect, describe, it, vi, beforeEach } from "vitest";
import { useForm, FormProvider } from "react-hook-form";

const slug = "cbde6f6a-8069-4e1b-aa7e-4ab8955ae411";
const productURL = `http://localhost:3000/products/${slug}`;
const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

const renderSubmitActionBar = (mode: "create" | "edit") => {
  const Wrapper = () => {
    const methods = useForm({
      defaultValues: {
        productName: "初期値",
      },
    });

    return (
      <FormProvider {...methods}>
        <input aria-label="プロダクト名" {...methods.register("productName")} />

        <SubmitActionBar mode={mode} productHref={productURL} />
      </FormProvider>
    );
  };

  return render(<Wrapper />);
};

describe("SubmitActionBar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  it("編集モードでは下書きボタンの代わりにキャンセルボタンが表示される", () => {
    // Arrange
    renderSubmitActionBar("edit");

    // Assert
    expect(screen.getByRole("link", { name: "キャンセル" })).toHaveTextContent(
      "キャンセル",
    );
    expect(
      screen.queryByRole("button", { name: "下書き保存" }),
    ).not.toBeInTheDocument();
  });

  it("作成モードでは下書きボタンが表示される", () => {
    // Arrange
    renderSubmitActionBar("create");

    // Assert
    expect(
      screen.getByRole("button", { name: "下書き保存" }),
    ).toHaveTextContent("下書き保存");
    expect(
      screen.queryByRole("link", { name: "キャンセル" }),
    ).not.toBeInTheDocument();
  });

  it("未変更の場合は確認ダイアログを表示せずプロダクト画面に遷移する", () => {
    // Arrange
    renderSubmitActionBar("edit");
    const cancelButton = screen.getByRole("link", { name: "キャンセル" });

    // Act
    cancelButton.click();

    // Assert
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "キャンセル" })).toHaveAttribute(
      "href",
      productURL,
    );
  });

  it("変更後に変更を破棄するとプロダクト画面に遷移する", () => {
    // Arrange
    renderSubmitActionBar("edit");

    const input = screen.getByRole("textbox", {
      name: "プロダクト名",
    });

    // Act
    fireEvent.change(input, {
      target: { value: "変更後の値" },
    });

    const cancelButton = screen.getByRole("button", {
      name: "キャンセル",
    });

    fireEvent.click(cancelButton);

    // Assert
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    // Act
    const deleteButton = screen.getByRole("button", {
      name: "変更を破棄",
    });

    fireEvent.click(deleteButton);

    // Assert
    expect(mockPush).toHaveBeenCalledWith(productURL);
  });

  it("変更後に編集を続けるとダイアログが閉じて入力値が維持される", () => {
    // Arrange
    renderSubmitActionBar("edit");

    const input = screen.getByRole("textbox", {
      name: "プロダクト名",
    });

    // Act
    fireEvent.change(input, {
      target: { value: "変更後の値" },
    });

    const cancelButton = screen.getByRole("button", {
      name: "キャンセル",
    });

    fireEvent.click(cancelButton);

    // Assert
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    // Act
    const continueButton = screen.getByRole("button", {
      name: "編集を続ける",
    });

    fireEvent.click(continueButton);

    // Assert
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(input).toHaveValue("変更後の値");
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("変更なしでは保存ボタンが非活性で、変更有では有効になる", () => {
    // Arrange
    renderSubmitActionBar("edit");

    // Assert
    expect(screen.getByRole("button", { name: "変更を保存" })).toBeDisabled();

    // Act
    const input = screen.getByRole("textbox", {
      name: "プロダクト名",
    });

    fireEvent.change(input, {
      target: { value: "変更後の値" },
    });

    // Assert
    expect(screen.getByRole("button", { name: "変更を保存" })).toBeEnabled();
  });
});
