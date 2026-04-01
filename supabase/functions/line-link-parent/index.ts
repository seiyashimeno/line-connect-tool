import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface LinkParentRequest {
  line_user_id: string;
  confirmation_code: string;
  parent_name: string;
  relationship: string;
  phone_number?: string;
}

interface LinkParentResponse {
  success: boolean;
  student_name: string;
  message?: string;
}

const VALID_RELATIONSHIPS = ['father', 'mother', 'grandfather', 'grandmother', 'other'];

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    // POSTメソッドのみ許可
    if (req.method !== "POST") {
      return new Response(
        JSON.stringify({ error: "Method not allowed" }),
        {
          status: 405,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // リクエストボディの取得とバリデーション
    const requestBody: LinkParentRequest = await req.json();

    // 必須フィールドの検証
    if (!requestBody.line_user_id) {
      return new Response(
        JSON.stringify({ error: "LINE User IDが指定されていません" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (!requestBody.confirmation_code) {
      return new Response(
        JSON.stringify({ error: "確認コードが指定されていません" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (!requestBody.parent_name || requestBody.parent_name.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: "保護者名が指定されていません" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (!requestBody.relationship) {
      return new Response(
        JSON.stringify({ error: "続柄が指定されていません" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // 続柄の妥当性チェック
    if (!VALID_RELATIONSHIPS.includes(requestBody.relationship)) {
      return new Response(
        JSON.stringify({ error: "無効な続柄です" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // 保護者名の文字数チェック（1〜100文字）
    if (requestBody.parent_name.trim().length > 100) {
      return new Response(
        JSON.stringify({ error: "保護者名は100文字以内で入力してください" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const { line_user_id, confirmation_code, parent_name, relationship, phone_number } = requestBody;

    // Supabaseクライアントの初期化（Service Role Key使用でRLSバイパス）
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // 1. 確認コードの有効性を再確認
    const { data: confirmationCodeData, error: codeError } = await supabase
      .from("parent_confirmation_codes")
      .select("*")
      .eq("code", confirmation_code)
      .maybeSingle();

    if (codeError) {
      console.error("Database error:", codeError);
      return new Response(
        JSON.stringify({ error: "データベースエラーが発生しました" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (!confirmationCodeData) {
      return new Response(
        JSON.stringify({ error: "無効なコードです" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // 使用済みチェック
    if (confirmationCodeData.is_used) {
      return new Response(
        JSON.stringify({ error: "すでに使用済みのコードです" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // 有効期限チェック
    const now = new Date();
    const expiresAt = new Date(confirmationCodeData.expires_at);

    if (expiresAt < now) {
      return new Response(
        JSON.stringify({ error: "有効期限切れです" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // 2. 重複チェック（同じLINE User IDと生徒IDの組み合わせ）
    const { data: existingAccount, error: duplicateError } = await supabase
      .from("parent_line_accounts")
      .select("id")
      .eq("line_user_id", line_user_id)
      .eq("student_id", confirmationCodeData.student_id)
      .maybeSingle();

    if (duplicateError && duplicateError.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error("Duplicate check error:", duplicateError);
      return new Response(
        JSON.stringify({ error: "データベースエラーが発生しました" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (existingAccount) {
      return new Response(
        JSON.stringify({ error: "このLINEアカウントはすでに登録されています" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // 3. parent_line_accountsにレコードを挿入
    const { error: insertError } = await supabase
      .from("parent_line_accounts")
      .insert({
        student_id: confirmationCodeData.student_id,
        line_user_id: line_user_id,
        parent_name: parent_name.trim(),
        phone_number: phone_number || null,
        relationship: relationship,
        is_active: true,
        store_id: confirmationCodeData.store_id,
      });

    if (insertError) {
      console.error("Insert error:", insertError);
      return new Response(
        JSON.stringify({
          error: "保護者情報の登録に失敗しました",
          details: insertError.message
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // 4. 確認コードを使用済みに更新
    const { error: updateError } = await supabase
      .from("parent_confirmation_codes")
      .update({
        is_used: true,
        used_at: new Date().toISOString(),
      })
      .eq("code", confirmation_code);

    if (updateError) {
      console.error("Update error:", updateError);
      // 挿入は成功しているので、エラーログのみ記録
      console.warn("Failed to mark confirmation code as used, but parent account was created");
    }

    // 生徒情報の取得
    let studentName = "塾チクゼン 太郎"; // デフォルト値

    const { data: student, error: studentError } = await supabase
      .from("students")
      .select("name")
      .eq("id", confirmationCodeData.student_id)
      .maybeSingle();

    if (!studentError && student) {
      studentName = student.name;
    }

    // 成功レスポンス
    const response: LinkParentResponse = {
      success: true,
      student_name: studentName,
      message: "保護者情報の登録が完了しました",
    };

    return new Response(
      JSON.stringify(response),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );

  } catch (error) {
    console.error("Unexpected error:", error);
    return new Response(
      JSON.stringify({
        error: "サーバーエラーが発生しました",
        details: error instanceof Error ? error.message : String(error)
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
