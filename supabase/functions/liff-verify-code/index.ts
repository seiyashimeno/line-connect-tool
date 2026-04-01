import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface VerifyCodeRequest {
  code: string;
}

interface VerifyCodeResponse {
  student_name: string;
  student_id: string;
  store_id: string;
}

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
    const requestBody: VerifyCodeRequest = await req.json();

    if (!requestBody.code) {
      return new Response(
        JSON.stringify({ error: "確認コードが指定されていません" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const { code } = requestBody;

    // コードの形式バリデーション（8文字の英数字）
    if (!/^[A-Z0-9]{8}$/.test(code)) {
      return new Response(
        JSON.stringify({ error: "無効な確認コード形式です" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Supabaseクライアントの初期化（Service Role Key使用でRLSバイパス）
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // 確認コードの検証
    const { data: confirmationCode, error: codeError } = await supabase
      .from("parent_confirmation_codes")
      .select("*")
      .eq("code", code)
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

    if (!confirmationCode) {
      return new Response(
        JSON.stringify({ error: "無効なコードです" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // 使用済みチェック
    if (confirmationCode.is_used) {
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
    const expiresAt = new Date(confirmationCode.expires_at);

    if (expiresAt < now) {
      return new Response(
        JSON.stringify({ error: "有効期限切れです" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // 生徒情報の取得（studentsテーブルが存在する場合）
    // テーブルが存在しない場合はダミーデータを返す
    let studentName = "塾チクゼン 太郎"; // デフォルト値

    const { data: student, error: studentError } = await supabase
      .from("students")
      .select("name")
      .eq("id", confirmationCode.student_id)
      .maybeSingle();

    if (!studentError && student) {
      studentName = student.name;
    }

    // レスポンス返却
    const response: VerifyCodeResponse = {
      student_name: studentName,
      student_id: confirmationCode.student_id,
      store_id: confirmationCode.store_id,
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
