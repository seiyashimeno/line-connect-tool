/*
  # 保護者LINE認証システム用テーブル作成

  ## 新規テーブル

  ### 1. parent_confirmation_codes
  保護者が生徒と紐付けるための確認コードを管理するテーブル
  - `id` (uuid, primary key) - レコードID
  - `code` (varchar(8), unique) - 確認コード（8桁の英数字）
  - `student_id` (uuid) - 生徒ID（外部キー想定）
  - `store_id` (uuid) - 教室ID（外部キー想定）
  - `is_used` (boolean) - 使用済みフラグ
  - `used_at` (timestamptz) - 使用日時
  - `created_at` (timestamptz) - 作成日時
  - `expires_at` (timestamptz) - 有効期限

  ### 2. parent_line_accounts
  保護者のLINEアカウント情報を管理するテーブル
  - `id` (uuid, primary key) - レコードID
  - `student_id` (uuid) - 生徒ID
  - `line_user_id` (text) - LINE User ID
  - `parent_name` (text) - 保護者名
  - `phone_number` (text) - 電話番号（オプション）
  - `relationship` (text) - 続柄（father/mother/grandfather/grandmother/other）
  - `is_active` (boolean) - アクティブフラグ
  - `store_id` (uuid) - 教室ID
  - `created_at` (timestamptz) - 作成日時
  - `updated_at` (timestamptz) - 更新日時

  ## セキュリティ
  - RLSを有効化し、認証済みユーザーのみアクセス可能に設定
  - Edge Functionsからはservice_role_keyでアクセス
*/

-- parent_confirmation_codes テーブル作成
CREATE TABLE IF NOT EXISTS parent_confirmation_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(8) UNIQUE NOT NULL,
  student_id UUID NOT NULL,
  store_id UUID NOT NULL,
  is_used BOOLEAN DEFAULT false,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);

-- parent_confirmation_codes のインデックス
CREATE INDEX IF NOT EXISTS idx_parent_confirmation_codes_code ON parent_confirmation_codes(code);
CREATE INDEX IF NOT EXISTS idx_parent_confirmation_codes_student_id ON parent_confirmation_codes(student_id);
CREATE INDEX IF NOT EXISTS idx_parent_confirmation_codes_is_used ON parent_confirmation_codes(is_used);

-- parent_line_accounts テーブル作成
CREATE TABLE IF NOT EXISTS parent_line_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL,
  line_user_id TEXT NOT NULL,
  parent_name TEXT NOT NULL,
  phone_number TEXT,
  relationship TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  store_id UUID NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- parent_line_accounts のインデックス
CREATE INDEX IF NOT EXISTS idx_parent_line_accounts_student_id ON parent_line_accounts(student_id);
CREATE INDEX IF NOT EXISTS idx_parent_line_accounts_line_user_id ON parent_line_accounts(line_user_id);
CREATE INDEX IF NOT EXISTS idx_parent_line_accounts_store_id ON parent_line_accounts(store_id);

-- 複合ユニーク制約（同じLINEユーザーIDと生徒IDの組み合わせは1つのみ）
CREATE UNIQUE INDEX IF NOT EXISTS idx_parent_line_accounts_unique 
  ON parent_line_accounts(line_user_id, student_id);

-- RLS有効化
ALTER TABLE parent_confirmation_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE parent_line_accounts ENABLE ROW LEVEL SECURITY;

-- RLSポリシー: Edge Functionsからはservice_role_keyでアクセスするため、通常のユーザーはアクセス不可
CREATE POLICY "Service role can manage confirmation codes"
  ON parent_confirmation_codes
  FOR ALL
  TO authenticated
  USING (false);

CREATE POLICY "Service role can manage parent accounts"
  ON parent_line_accounts
  FOR ALL
  TO authenticated
  USING (false);
