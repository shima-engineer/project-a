import { createClient } from "@/lib/supabase/server";

export const deleteProduct = async (slug: string) => {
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
  } catch (error) {
    console.error("削除エラー:", error);
    return {
      success: false,
      message: "削除に失敗しました。",
    };
  }
};
