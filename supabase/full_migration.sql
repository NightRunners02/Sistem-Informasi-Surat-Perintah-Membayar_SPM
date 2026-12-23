-- ============================================================================
-- FULL SUPABASE DATABASE MIGRATION (IDEMPOTENT & NON-DESTRUCTIVE)
-- Sistem Informasi Pengajuan, Verifikasi, Validasi, dan Pencairan
-- Surat Perintah Membayar (SPM) sampai Penerbitan SP2D Pemerintah Daerah
-- ============================================================================
-- CATATAN PENTING:
-- Repositori aplikasi saat ini masih berjalan pada mode simulasi localStorage
-- (belum terhubung ke proyek Supabase aktif). Skema di bawah ini diturunkan
-- secara akurat dari struktur TypeScript aktual pada:
--   - src/types.ts
--   - src/data/initialData.ts
--   - src/App.tsx & src/components/SPMDetail.tsx
--
-- URUTAN EKSEKUSI:
--   1. Ekstensi PostgreSQL
--   2. Tabel Master & Referensi (roles, skpds, users, pejabats, system_settings,
--      kategori_spms, sumber_pembiayaans, jenis_dokumens, bank_pencairans)
--   3. Tabel Transaksi Utama (spms, spm_dokumen_persyaratan, spm_histori_status)
--   4. Tabel Pengawasan & Notifikasi (audit_trails, notifications)
--   5. Index Performa & Integritas
--   6. Helper Function Auth & Trigger (updated_at, immutability, workflow guard)
--   7. RPC Workflow Server-Side (atomic, role-checked, audit-logged)
--   8. Row Level Security (RLS) & Policies per Role/SKPD
--   9. Private Storage Buckets & Storage Policies
--  10. Seed Referensi Minimum (ON CONFLICT DO NOTHING)
--  11. Query Validasi Pasca-Migrasi
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. EKSTENSI
-- ----------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 2. TABEL MASTER & REFERENSI
-- ----------------------------------------------------------------------------

-- 2.1 Roles
CREATE TABLE IF NOT EXISTS public.roles (
  id text PRIMARY KEY CHECK (id IN ('ADMIN', 'BUD', 'PPK', 'BENDAHARA')),
  nama_role text NOT NULL,
  deskripsi text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2.2 SKPD (Satuan Kerja Perangkat Daerah)
CREATE TABLE IF NOT EXISTS public.skpds (
  id text PRIMARY KEY DEFAULT ('SKPD-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
  kode_skpd text NOT NULL UNIQUE,
  nama_skpd text NOT NULL,
  alamat text NOT NULL DEFAULT '',
  telepon text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  pimpinan text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Non-Aktif')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2.3 Users (Profil aplikasi terhubung ke auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id text PRIMARY KEY DEFAULT ('U-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
  auth_user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  username text NOT NULL UNIQUE,
  nama_lengkap text NOT NULL,
  email text NOT NULL UNIQUE,
  no_hp text NOT NULL DEFAULT '',
  role_id text NOT NULL REFERENCES public.roles(id) ON DELETE RESTRICT,
  skpd_id text REFERENCES public.skpds(id) ON DELETE SET NULL,
  foto text,
  last_login timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_users_skpd_required_for_skpd_roles
    CHECK (
      role_id IN ('ADMIN', 'BUD') OR skpd_id IS NOT NULL
    )
);

-- 2.4 Pejabat Otoritas / Penandatangan
CREATE TABLE IF NOT EXISTS public.pejabats (
  id text PRIMARY KEY DEFAULT ('P-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
  nama text NOT NULL,
  nip text NOT NULL UNIQUE,
  jabatan text NOT NULL,
  skpd_id text REFERENCES public.skpds(id) ON DELETE SET NULL,
  is_aktif boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2.5 Pengaturan Sistem (single-row config)
CREATE TABLE IF NOT EXISTS public.system_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  nama_aplikasi text NOT NULL DEFAULT 'e-SPM Pemerintah Daerah',
  tahun_anggaran integer NOT NULL DEFAULT 2026 CHECK (tahun_anggaran BETWEEN 2020 AND 2100),
  pemerintah_daerah text NOT NULL DEFAULT 'Pemerintah Daerah',
  logo_url text,
  maintenance_mode boolean NOT NULL DEFAULT false,
  login_layout text NOT NULL DEFAULT 'split_panel'
    CHECK (login_layout IN ('hero_card', 'split_panel', 'glassmorphism', 'modern_government', 'enterprise', 'minimal')),
  login_effect text NOT NULL DEFAULT 'none'
    CHECK (login_effect IN ('rain', 'snow', 'particles', 'floating', 'gradient', 'none')),
  login_animations_enabled boolean NOT NULL DEFAULT true,
  login_background_url text,
  theme_color_primary text NOT NULL DEFAULT '#059669',
  theme_color_secondary text NOT NULL DEFAULT '#10b981',
  theme_color_sidebar text NOT NULL DEFAULT '#1e293b',
  theme_color_header text NOT NULL DEFAULT '#ffffff',
  theme_color_login_btn text NOT NULL DEFAULT '#059669',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2.6 Master Kategori SPM
CREATE TABLE IF NOT EXISTS public.kategori_spms (
  id text PRIMARY KEY DEFAULT ('KAT-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
  kode_kategori text NOT NULL UNIQUE,
  nama_kategori text NOT NULL UNIQUE,
  deskripsi text,
  status text NOT NULL DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Non-Aktif')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2.7 Master Sumber Pembiayaan / Dana
CREATE TABLE IF NOT EXISTS public.sumber_pembiayaans (
  id text PRIMARY KEY DEFAULT ('SMB-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
  kode_sumber text NOT NULL UNIQUE,
  nama_sumber text NOT NULL UNIQUE,
  deskripsi text,
  status text NOT NULL DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Non-Aktif')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2.8 Master Jenis Dokumen Persyaratan
CREATE TABLE IF NOT EXISTS public.jenis_dokumens (
  id text PRIMARY KEY DEFAULT ('DOC-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
  kode_dokumen text NOT NULL UNIQUE,
  nama_dokumen text NOT NULL UNIQUE,
  deskripsi text,
  required boolean NOT NULL DEFAULT true,
  status text NOT NULL DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Non-Aktif')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2.9 Master Bank Pencairan
CREATE TABLE IF NOT EXISTS public.bank_pencairans (
  id text PRIMARY KEY DEFAULT ('BANK-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
  nama_bank text NOT NULL UNIQUE,
  kode_bank text NOT NULL UNIQUE,
  jenis_bank text NOT NULL DEFAULT 'Bank BPD',
  status text NOT NULL DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Non-Aktif')),
  tanggal_dibuat date NOT NULL DEFAULT CURRENT_DATE,
  keterangan text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3. TABEL TRANSAKSI UTAMA (SPM -> SP2D)
-- ----------------------------------------------------------------------------

-- 3.1 Transaksi SPM
CREATE TABLE IF NOT EXISTS public.spms (
  id text PRIMARY KEY DEFAULT ('SPM-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
  nomor_spm text NOT NULL UNIQUE,
  tanggal_spm date NOT NULL DEFAULT CURRENT_DATE,
  skpd_id text NOT NULL REFERENCES public.skpds(id) ON DELETE RESTRICT,
  created_by text REFERENCES public.users(id) ON DELETE SET NULL,
  kategori text NOT NULL,
  sumber_dana text NOT NULL,
  nominal numeric(18,2) NOT NULL CHECK (nominal > 0),
  potongan numeric(18,2) NOT NULL DEFAULT 0 CHECK (potongan >= 0),
  netto numeric(18,2) NOT NULL CHECK (netto >= 0),
  penerima text NOT NULL,
  rekening_penerima text NOT NULL,
  bank text NOT NULL,
  uraian text NOT NULL,
  status text NOT NULL DEFAULT 'Draft' CHECK (
    status IN (
      'Draft',
      'Menunggu Upload',
      'Menunggu Verifikasi PPK',
      'Disetujui PPK',
      'Menunggu Verifikasi BUD',
      'Diterima BUD',
      'SP2D Terbit',
      'Selesai',
      'Revisi PPK',
      'Ditolak BUD'
    )
  ),
  nomor_sp2d text UNIQUE,
  tanggal_sp2d date,
  file_sp2d text,
  sp2d_storage_path text,
  nominal_cair numeric(18,2) CHECK (nominal_cair IS NULL OR nominal_cair >= 0),
  is_deleted boolean NOT NULL DEFAULT false,
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_spms_potongan_lte_nominal CHECK (potongan <= nominal),
  CONSTRAINT chk_spms_netto_matches CHECK (netto = nominal - potongan),
  CONSTRAINT chk_spms_sp2d_fields_when_issued CHECK (
    status NOT IN ('SP2D Terbit', 'Selesai')
    OR (nomor_sp2d IS NOT NULL AND tanggal_sp2d IS NOT NULL)
  )
);

-- 3.2 Dokumen Persyaratan per SPM
CREATE TABLE IF NOT EXISTS public.spm_dokumen_persyaratan (
  id text PRIMARY KEY DEFAULT ('DOK-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
  spm_id text NOT NULL REFERENCES public.spms(id) ON DELETE CASCADE,
  jenis_dokumen_id text REFERENCES public.jenis_dokumens(id) ON DELETE SET NULL,
  nama_dokumen text NOT NULL,
  required boolean NOT NULL DEFAULT true,
  file_name text,
  file_size text,
  storage_path text,
  mime_type text,
  status text NOT NULL DEFAULT 'Belum Diupload' CHECK (
    status IN ('Belum Diupload', 'Lengkap', 'Perlu Revisi', 'Disetujui')
  ),
  catatan text,
  uploaded_by text REFERENCES public.users(id) ON DELETE SET NULL,
  verified_by text REFERENCES public.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3.3 Histori Status Workflow per SPM (append-only)
CREATE TABLE IF NOT EXISTS public.spm_histori_status (
  id bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  spm_id text NOT NULL REFERENCES public.spms(id) ON DELETE CASCADE,
  status text NOT NULL CHECK (
    status IN (
      'Draft',
      'Menunggu Upload',
      'Menunggu Verifikasi PPK',
      'Disetujui PPK',
      'Menunggu Verifikasi BUD',
      'Diterima BUD',
      'SP2D Terbit',
      'Selesai',
      'Revisi PPK',
      'Ditolak BUD'
    )
  ),
  tanggal timestamptz NOT NULL DEFAULT now(),
  aktor_user_id text REFERENCES public.users(id) ON DELETE SET NULL,
  aktor text NOT NULL,
  catatan text
);

-- ----------------------------------------------------------------------------
-- 4. TABEL PENGAWASAN & NOTIFIKASI
-- ----------------------------------------------------------------------------

-- 4.1 Audit Trail (append-only, immutable)
CREATE TABLE IF NOT EXISTS public.audit_trails (
  id text PRIMARY KEY DEFAULT ('A-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 14)),
  timestamp timestamptz NOT NULL DEFAULT now(),
  user_id text,
  user_nama text NOT NULL,
  role_nama text NOT NULL,
  action text NOT NULL CHECK (
    action IN (
      'Login',
      'Logout',
      'Tambah Data',
      'Edit Data',
      'Hapus Data',
      'Upload File',
      'Download File',
      'Approval',
      'Revisi/Penolakan'
    )
  ),
  details text NOT NULL
);

-- 4.2 Notifikasi Pengguna
CREATE TABLE IF NOT EXISTS public.notifications (
  id text PRIMARY KEY DEFAULT ('N-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
  timestamp timestamptz NOT NULL DEFAULT now(),
  title text NOT NULL,
  message text NOT NULL,
  read boolean NOT NULL DEFAULT false,
  type text NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'error')),
  skpd_id text REFERENCES public.skpds(id) ON DELETE CASCADE,
  role_target text REFERENCES public.roles(id) ON DELETE CASCADE
);

-- ----------------------------------------------------------------------------
-- 5. INDEX PERFORMA & RELASI
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_users_role_id ON public.users(role_id);
CREATE INDEX IF NOT EXISTS idx_users_skpd_id ON public.users(skpd_id);
CREATE INDEX IF NOT EXISTS idx_users_auth_uid ON public.users(auth_user_id);

CREATE INDEX IF NOT EXISTS idx_pejabats_skpd_id ON public.pejabats(skpd_id);

CREATE INDEX IF NOT EXISTS idx_spms_skpd_id ON public.spms(skpd_id);
CREATE INDEX IF NOT EXISTS idx_spms_status ON public.spms(status);
CREATE INDEX IF NOT EXISTS idx_spms_tanggal ON public.spms(tanggal_spm DESC);
CREATE INDEX IF NOT EXISTS idx_spms_not_deleted ON public.spms(is_deleted) WHERE is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_spms_kategori ON public.spms(kategori);
CREATE INDEX IF NOT EXISTS idx_spms_sumber_dana ON public.spms(sumber_dana);

CREATE INDEX IF NOT EXISTS idx_spm_dokumen_spm_id ON public.spm_dokumen_persyaratan(spm_id);
CREATE INDEX IF NOT EXISTS idx_spm_dokumen_status ON public.spm_dokumen_persyaratan(status);

CREATE INDEX IF NOT EXISTS idx_spm_histori_spm_id ON public.spm_histori_status(spm_id, tanggal DESC);

CREATE INDEX IF NOT EXISTS idx_audit_trails_timestamp ON public.audit_trails(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_audit_trails_action ON public.audit_trails(action);

CREATE INDEX IF NOT EXISTS idx_notifications_target ON public.notifications(role_target, skpd_id, read, timestamp DESC);

-- ----------------------------------------------------------------------------
-- 6. HELPER FUNCTIONS & TRIGGERS
-- ----------------------------------------------------------------------------

-- 6.1 Auto-update updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'skpds', 'users', 'pejabats', 'system_settings',
    'kategori_spms', 'sumber_pembiayaans', 'jenis_dokumens',
    'bank_pencairans', 'spms', 'spm_dokumen_persyaratan'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', t, t);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      t, t
    );
  END LOOP;
END;
$$;

-- 6.2 Helper auth context
CREATE OR REPLACE FUNCTION public.current_app_user_id()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT u.id FROM public.users u WHERE u.auth_user_id = auth.uid() AND u.is_active = true LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT u.role_id FROM public.users u WHERE u.auth_user_id = auth.uid() AND u.is_active = true LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_user_skpd_id()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT u.skpd_id FROM public.users u WHERE u.auth_user_id = auth.uid() AND u.is_active = true LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_active_app_user()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users u WHERE u.auth_user_id = auth.uid() AND u.is_active = true
  );
$$;

-- 6.3 Immutability guard untuk audit_trails & spm_histori_status
CREATE OR REPLACE FUNCTION public.prevent_log_mutation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'Log tabel % bersifat permanen (append-only) dan tidak boleh diubah atau dihapus.', TG_TABLE_NAME;
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_trails_immutable ON public.audit_trails;
CREATE TRIGGER trg_audit_trails_immutable
  BEFORE UPDATE OR DELETE ON public.audit_trails
  FOR EACH ROW EXECUTE FUNCTION public.prevent_log_mutation();

DROP TRIGGER IF EXISTS trg_spm_histori_immutable ON public.spm_histori_status;
CREATE TRIGGER trg_spm_histori_immutable
  BEFORE UPDATE OR DELETE ON public.spm_histori_status
  FOR EACH ROW EXECUTE FUNCTION public.prevent_log_mutation();

-- 6.4 Trigger validasi urutan workflow SPM -> SP2D & kelengkapan dokumen wajib
CREATE OR REPLACE FUNCTION public.enforce_spm_workflow_transition()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_allowed boolean := false;
  v_incomplete_count integer := 0;
BEGIN
  IF NEW.status = OLD.status THEN
    RETURN NEW;
  END IF;

  v_allowed := CASE OLD.status
    WHEN 'Draft' THEN NEW.status IN ('Menunggu Upload', 'Menunggu Verifikasi PPK')
    WHEN 'Menunggu Upload' THEN NEW.status IN ('Menunggu Verifikasi PPK')
    WHEN 'Menunggu Verifikasi PPK' THEN NEW.status IN ('Disetujui PPK', 'Menunggu Verifikasi BUD', 'Revisi PPK')
    WHEN 'Disetujui PPK' THEN NEW.status IN ('Menunggu Verifikasi BUD')
    WHEN 'Revisi PPK' THEN NEW.status IN ('Menunggu Upload', 'Menunggu Verifikasi PPK')
    WHEN 'Menunggu Verifikasi BUD' THEN NEW.status IN ('Diterima BUD', 'Ditolak BUD')
    WHEN 'Ditolak BUD' THEN NEW.status IN ('Menunggu Upload', 'Menunggu Verifikasi PPK')
    WHEN 'Diterima BUD' THEN NEW.status IN ('SP2D Terbit')
    WHEN 'SP2D Terbit' THEN NEW.status IN ('Selesai')
    ELSE false
  END;

  IF NOT v_allowed THEN
    RAISE EXCEPTION 'Transisi status tidak valid dari "%" ke "%". Tahapan workflow tidak boleh dilewati.', OLD.status, NEW.status;
  END IF;

  -- Cek kelengkapan seluruh dokumen wajib sebelum maju ke tahap verifikasi/validasi/SP2D
  IF NEW.status IN ('Menunggu Verifikasi PPK', 'Menunggu Verifikasi BUD', 'Diterima BUD', 'SP2D Terbit') THEN
    SELECT count(*) INTO v_incomplete_count
    FROM public.spm_dokumen_persyaratan d
    WHERE d.spm_id = NEW.id
      AND d.required = true
      AND d.status NOT IN ('Lengkap', 'Disetujui');

    IF v_incomplete_count > 0 THEN
      RAISE EXCEPTION 'Tidak dapat memproses ke status "%": masih terdapat % dokumen wajib yang belum lengkap atau perlu revisi.', NEW.status, v_incomplete_count;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_spms_workflow_guard ON public.spms;
CREATE TRIGGER trg_spms_workflow_guard
  BEFORE UPDATE OF status ON public.spms
  FOR EACH ROW EXECUTE FUNCTION public.enforce_spm_workflow_transition();

-- ----------------------------------------------------------------------------
-- 7. RPC SERVER-SIDE WORKFLOW (ATOMIC, ROLE-CHECKED, AUDIT-LOGGED)
-- ----------------------------------------------------------------------------

-- 7.1 Bendahara -> Ajukan ke PPK
CREATE OR REPLACE FUNCTION public.submit_spm_to_ppk(p_spm_id text, p_catatan text DEFAULT NULL)
RETURNS public.spms
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user public.users%ROWTYPE;
  v_spm public.spms%ROWTYPE;
BEGIN
  SELECT * INTO v_user FROM public.users WHERE auth_user_id = auth.uid() AND is_active = true;
  IF v_user.id IS NULL OR v_user.role_id <> 'BENDAHARA' THEN
    RAISE EXCEPTION 'Hanya Bendahara SKPD aktif yang dapat mengajukan SPM ke PPK.';
  END IF;

  SELECT * INTO v_spm FROM public.spms WHERE id = p_spm_id AND is_deleted = false FOR UPDATE;
  IF v_spm.id IS NULL THEN
    RAISE EXCEPTION 'SPM tidak ditemukan.';
  END IF;
  IF v_spm.skpd_id <> v_user.skpd_id THEN
    RAISE EXCEPTION 'Anda tidak memiliki akses terhadap SPM SKPD lain.';
  END IF;

  UPDATE public.spms SET status = 'Menunggu Verifikasi PPK' WHERE id = p_spm_id RETURNING * INTO v_spm;

  INSERT INTO public.spm_histori_status (spm_id, status, aktor_user_id, aktor, catatan)
  VALUES (p_spm_id, 'Menunggu Verifikasi PPK', v_user.id, v_user.nama_lengkap, COALESCE(NULLIF(trim(p_catatan), ''), 'Berkas lengkap diajukan ke PPK.'));

  INSERT INTO public.audit_trails (user_id, user_nama, role_nama, action, details)
  VALUES (v_user.id, v_user.nama_lengkap, v_user.role_id, 'Edit Data', format('Mengajukan SPM %s ke PPK SKPD.', v_spm.nomor_spm));

  INSERT INTO public.notifications (title, message, type, skpd_id, role_target)
  VALUES ('Verifikasi SPM Baru', format('SPM %s menunggu verifikasi PPK SKPD.', v_spm.nomor_spm), 'warning', v_spm.skpd_id, 'PPK');

  RETURN v_spm;
END;
$$;

-- 7.2 PPK -> Setujui atau Minta Revisi
CREATE OR REPLACE FUNCTION public.verify_spm_ppk(p_spm_id text, p_approve boolean, p_catatan text DEFAULT NULL)
RETURNS public.spms
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user public.users%ROWTYPE;
  v_spm public.spms%ROWTYPE;
  v_target_status text;
BEGIN
  SELECT * INTO v_user FROM public.users WHERE auth_user_id = auth.uid() AND is_active = true;
  IF v_user.id IS NULL OR v_user.role_id <> 'PPK' THEN
    RAISE EXCEPTION 'Hanya PPK SKPD aktif yang dapat memverifikasi SPM.';
  END IF;

  SELECT * INTO v_spm FROM public.spms WHERE id = p_spm_id AND is_deleted = false FOR UPDATE;
  IF v_spm.id IS NULL OR v_spm.skpd_id <> v_user.skpd_id THEN
    RAISE EXCEPTION 'SPM tidak ditemukan atau bukan kewenangan SKPD Anda.';
  END IF;
  IF v_spm.status <> 'Menunggu Verifikasi PPK' THEN
    RAISE EXCEPTION 'Status SPM saat ini (%) tidak berada pada antrean verifikasi PPK.', v_spm.status;
  END IF;

  IF NOT p_approve AND COALESCE(trim(p_catatan), '') = '' THEN
    RAISE EXCEPTION 'Catatan revisi wajib diisi saat mengembalikan SPM.';
  END IF;

  IF p_approve THEN
    UPDATE public.spm_dokumen_persyaratan
      SET status = 'Disetujui', verified_by = v_user.id, catatan = COALESCE(catatan, 'Disetujui PPK SKPD')
      WHERE spm_id = p_spm_id AND status = 'Lengkap';
    v_target_status := 'Menunggu Verifikasi BUD';
  ELSE
    v_target_status := 'Revisi PPK';
  END IF;

  UPDATE public.spms SET status = v_target_status WHERE id = p_spm_id RETURNING * INTO v_spm;

  IF p_approve THEN
    INSERT INTO public.spm_histori_status (spm_id, status, aktor_user_id, aktor, catatan)
    VALUES (p_spm_id, 'Disetujui PPK', v_user.id, v_user.nama_lengkap, COALESCE(NULLIF(trim(p_catatan), ''), 'Disetujui PPK internal SKPD.'));
    INSERT INTO public.spm_histori_status (spm_id, status, aktor_user_id, aktor, catatan)
    VALUES (p_spm_id, 'Menunggu Verifikasi BUD', NULL, 'System', 'Diteruskan ke antrean Kuasa BUD BPKAD.');
    INSERT INTO public.notifications (title, message, type, role_target)
    VALUES ('Antrean Verifikasi BUD', format('SPM %s telah disetujui PPK dan masuk antrean BUD.', v_spm.nomor_spm), 'info', 'BUD');
  ELSE
    INSERT INTO public.spm_histori_status (spm_id, status, aktor_user_id, aktor, catatan)
    VALUES (p_spm_id, 'Revisi PPK', v_user.id, v_user.nama_lengkap, trim(p_catatan));
    INSERT INTO public.notifications (title, message, type, skpd_id, role_target)
    VALUES ('Perlu Revisi Dokumen', format('PPK meminta revisi pada SPM %s.', v_spm.nomor_spm), 'error', v_spm.skpd_id, 'BENDAHARA');
  END IF;

  INSERT INTO public.audit_trails (user_id, user_nama, role_nama, action, details)
  VALUES (
    v_user.id, v_user.nama_lengkap, v_user.role_id,
    CASE WHEN p_approve THEN 'Approval' ELSE 'Revisi/Penolakan' END,
    format('%s SPM %s oleh PPK.', CASE WHEN p_approve THEN 'Menyetujui' ELSE 'Meminta revisi' END, v_spm.nomor_spm)
  );

  RETURN v_spm;
END;
$$;

-- 7.3 BUD -> Validasi & Persetujuan / Penolakan
CREATE OR REPLACE FUNCTION public.validate_spm_bud(p_spm_id text, p_approve boolean, p_catatan text DEFAULT NULL)
RETURNS public.spms
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user public.users%ROWTYPE;
  v_spm public.spms%ROWTYPE;
  v_target_status text;
BEGIN
  SELECT * INTO v_user FROM public.users WHERE auth_user_id = auth.uid() AND is_active = true;
  IF v_user.id IS NULL OR v_user.role_id <> 'BUD' THEN
    RAISE EXCEPTION 'Hanya Kuasa BUD aktif yang dapat memvalidasi SPM.';
  END IF;

  SELECT * INTO v_spm FROM public.spms WHERE id = p_spm_id AND is_deleted = false FOR UPDATE;
  IF v_spm.id IS NULL OR v_spm.status <> 'Menunggu Verifikasi BUD' THEN
    RAISE EXCEPTION 'SPM tidak ditemukan atau tidak berada pada antrean validasi BUD.';
  END IF;

  IF NOT p_approve AND COALESCE(trim(p_catatan), '') = '' THEN
    RAISE EXCEPTION 'Alasan penolakan wajib diisi.';
  END IF;

  IF p_approve THEN
    UPDATE public.spm_dokumen_persyaratan
      SET status = 'Disetujui', verified_by = v_user.id, catatan = 'Sesuai / Validasi BUD'
      WHERE spm_id = p_spm_id AND status IN ('Lengkap', 'Disetujui');
    v_target_status := 'Diterima BUD';
  ELSE
    v_target_status := 'Ditolak BUD';
  END IF;

  UPDATE public.spms SET status = v_target_status WHERE id = p_spm_id RETURNING * INTO v_spm;

  INSERT INTO public.spm_histori_status (spm_id, status, aktor_user_id, aktor, catatan)
  VALUES (
    p_spm_id, v_target_status, v_user.id, v_user.nama_lengkap,
    COALESCE(NULLIF(trim(p_catatan), ''), CASE WHEN p_approve THEN 'Berkas divalidasi sah oleh Kuasa BUD.' ELSE 'Ditolak BUD.' END)
  );

  INSERT INTO public.audit_trails (user_id, user_nama, role_nama, action, details)
  VALUES (
    v_user.id, v_user.nama_lengkap, v_user.role_id,
    CASE WHEN p_approve THEN 'Approval' ELSE 'Revisi/Penolakan' END,
    format('%s SPM %s oleh BUD.', CASE WHEN p_approve THEN 'Memvalidasi' ELSE 'Menolak' END, v_spm.nomor_spm)
  );

  IF NOT p_approve THEN
    INSERT INTO public.notifications (title, message, type, skpd_id, role_target)
    VALUES ('Pengajuan SPM Ditolak BUD', format('Kuasa BUD mengembalikan SPM %s untuk perbaikan.', v_spm.nomor_spm), 'error', v_spm.skpd_id, 'BENDAHARA');
  END IF;

  RETURN v_spm;
END;
$$;

-- 7.4 BUD -> Terbitkan SP2D
CREATE OR REPLACE FUNCTION public.issue_sp2d(
  p_spm_id text,
  p_nomor_sp2d text,
  p_tanggal_sp2d date DEFAULT CURRENT_DATE,
  p_storage_path text DEFAULT NULL
)
RETURNS public.spms
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user public.users%ROWTYPE;
  v_spm public.spms%ROWTYPE;
BEGIN
  SELECT * INTO v_user FROM public.users WHERE auth_user_id = auth.uid() AND is_active = true;
  IF v_user.id IS NULL OR v_user.role_id <> 'BUD' THEN
    RAISE EXCEPTION 'Hanya Kuasa BUD aktif yang dapat menerbitkan SP2D.';
  END IF;

  IF COALESCE(trim(p_nomor_sp2d), '') = '' THEN
    RAISE EXCEPTION 'Nomor SP2D wajib diisi.';
  END IF;

  SELECT * INTO v_spm FROM public.spms WHERE id = p_spm_id AND is_deleted = false FOR UPDATE;
  IF v_spm.id IS NULL OR v_spm.status <> 'Diterima BUD' THEN
    RAISE EXCEPTION 'SP2D hanya dapat diterbitkan untuk SPM berstatus Diterima BUD.';
  END IF;

  UPDATE public.spms
  SET
    status = 'SP2D Terbit',
    nomor_sp2d = trim(p_nomor_sp2d),
    tanggal_sp2d = p_tanggal_sp2d,
    file_sp2d = 'SP2D-' || regexp_replace(trim(p_nomor_sp2d), '[^a-zA-Z0-9]', '_', 'g') || '.pdf',
    sp2d_storage_path = p_storage_path,
    nominal_cair = netto
  WHERE id = p_spm_id
  RETURNING * INTO v_spm;

  INSERT INTO public.spm_histori_status (spm_id, status, aktor_user_id, aktor, catatan)
  VALUES (p_spm_id, 'SP2D Terbit', v_user.id, v_user.nama_lengkap, format('SP2D nomor %s diterbitkan.', trim(p_nomor_sp2d)));

  INSERT INTO public.audit_trails (user_id, user_nama, role_nama, action, details)
  VALUES (v_user.id, v_user.nama_lengkap, v_user.role_id, 'Approval', format('Menerbitkan SP2D %s untuk SPM %s.', trim(p_nomor_sp2d), v_spm.nomor_spm));

  INSERT INTO public.notifications (title, message, type, skpd_id)
  VALUES ('SP2D Terbit', format('SP2D %s telah diterbitkan untuk SPM %s.', trim(p_nomor_sp2d), v_spm.nomor_spm), 'success', v_spm.skpd_id);

  RETURN v_spm;
END;
$$;

-- 7.5 BUD -> Selesaikan & Arsipkan
CREATE OR REPLACE FUNCTION public.complete_disbursement(p_spm_id text, p_catatan text DEFAULT NULL)
RETURNS public.spms
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user public.users%ROWTYPE;
  v_spm public.spms%ROWTYPE;
BEGIN
  SELECT * INTO v_user FROM public.users WHERE auth_user_id = auth.uid() AND is_active = true;
  IF v_user.id IS NULL OR v_user.role_id <> 'BUD' THEN
    RAISE EXCEPTION 'Hanya Kuasa BUD aktif yang dapat menyelesaikan pencairan & arsip SP2D.';
  END IF;

  SELECT * INTO v_spm FROM public.spms WHERE id = p_spm_id AND is_deleted = false FOR UPDATE;
  IF v_spm.id IS NULL OR v_spm.status <> 'SP2D Terbit' THEN
    RAISE EXCEPTION 'Hanya SP2D berstatus "SP2D Terbit" yang dapat diselesaikan ke arsip.';
  END IF;

  UPDATE public.spms SET status = 'Selesai' WHERE id = p_spm_id RETURNING * INTO v_spm;

  INSERT INTO public.spm_histori_status (spm_id, status, aktor_user_id, aktor, catatan)
  VALUES (p_spm_id, 'Selesai', v_user.id, v_user.nama_lengkap, COALESCE(NULLIF(trim(p_catatan), ''), 'Pencairan selesai dan diarsipkan.'));

  INSERT INTO public.audit_trails (user_id, user_nama, role_nama, action, details)
  VALUES (v_user.id, v_user.nama_lengkap, v_user.role_id, 'Approval', format('Mengarsipkan SP2D %s.', COALESCE(v_spm.nomor_sp2d, v_spm.nomor_spm)));

  RETURN v_spm;
END;
$$;

-- ----------------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skpds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pejabats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kategori_spms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sumber_pembiayaans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jenis_dokumens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bank_pencairans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spm_dokumen_persyaratan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spm_histori_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_trails ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Master referensi: baca oleh pengguna aktif; tulis hanya ADMIN
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'roles', 'skpds', 'pejabats', 'system_settings',
    'kategori_spms', 'sumber_pembiayaans', 'jenis_dokumens', 'bank_pencairans'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I_read_active ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY %I_read_active ON public.%I FOR SELECT USING (public.is_active_app_user());',
      tbl, tbl
    );
    EXECUTE format('DROP POLICY IF EXISTS %I_admin_write ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY %I_admin_write ON public.%I FOR ALL USING (public.current_user_role() = ''ADMIN'') WITH CHECK (public.current_user_role() = ''ADMIN'');',
      tbl, tbl
    );
  END LOOP;
END;
$$;

-- Users: profil sendiri, ADMIN semua, BUD baca daftar untuk pelaporan
DROP POLICY IF EXISTS users_select_policy ON public.users;
CREATE POLICY users_select_policy ON public.users
  FOR SELECT USING (
    auth_user_id = auth.uid()
    OR public.current_user_role() IN ('ADMIN', 'BUD')
  );

DROP POLICY IF EXISTS users_admin_write ON public.users;
CREATE POLICY users_admin_write ON public.users
  FOR ALL
  USING (public.current_user_role() = 'ADMIN')
  WITH CHECK (public.current_user_role() = 'ADMIN');

-- SPMs: ADMIN/BUD lihat semua; PPK/BENDAHARA hanya SKPD sendiri
DROP POLICY IF EXISTS spms_select_policy ON public.spms;
CREATE POLICY spms_select_policy ON public.spms
  FOR SELECT USING (
    is_deleted = false AND (
      public.current_user_role() IN ('ADMIN', 'BUD')
      OR (public.current_user_role() IN ('PPK', 'BENDAHARA') AND skpd_id = public.current_user_skpd_id())
    )
  );

DROP POLICY IF EXISTS spms_insert_policy ON public.spms;
CREATE POLICY spms_insert_policy ON public.spms
  FOR INSERT WITH CHECK (
    public.current_user_role() = 'ADMIN'
    OR (
      public.current_user_role() = 'BENDAHARA'
      AND skpd_id = public.current_user_skpd_id()
      AND status = 'Draft'
    )
  );

DROP POLICY IF EXISTS spms_update_policy ON public.spms;
CREATE POLICY spms_update_policy ON public.spms
  FOR UPDATE USING (
    public.current_user_role() = 'ADMIN'
    OR (
      public.current_user_role() = 'BENDAHARA'
      AND skpd_id = public.current_user_skpd_id()
      AND status IN ('Draft', 'Menunggu Upload', 'Revisi PPK', 'Ditolak BUD')
    )
    OR (
      public.current_user_role() = 'PPK'
      AND skpd_id = public.current_user_skpd_id()
      AND status = 'Menunggu Verifikasi PPK'
    )
    OR (
      public.current_user_role() = 'BUD'
      AND status IN ('Menunggu Verifikasi BUD', 'Diterima BUD', 'SP2D Terbit')
    )
  )
  WITH CHECK (
    public.current_user_role() IN ('ADMIN', 'BUD')
    OR skpd_id = public.current_user_skpd_id()
  );

-- Tidak ada hard delete dari klien; gunakan soft delete is_deleted = true melalui UPDATE
DROP POLICY IF EXISTS spms_delete_policy ON public.spms;
CREATE POLICY spms_delete_policy ON public.spms
  FOR DELETE USING (public.current_user_role() = 'ADMIN');

-- Dokumen persyaratan mengikuti visibilitas SPM induk
DROP POLICY IF EXISTS spm_dokumen_select_policy ON public.spm_dokumen_persyaratan;
CREATE POLICY spm_dokumen_select_policy ON public.spm_dokumen_persyaratan
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.spms s
      WHERE s.id = spm_id
        AND s.is_deleted = false
        AND (
          public.current_user_role() IN ('ADMIN', 'BUD')
          OR (public.current_user_role() IN ('PPK', 'BENDAHARA') AND s.skpd_id = public.current_user_skpd_id())
        )
    )
  );

DROP POLICY IF EXISTS spm_dokumen_insert_policy ON public.spm_dokumen_persyaratan;
CREATE POLICY spm_dokumen_insert_policy ON public.spm_dokumen_persyaratan
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.spms s
      WHERE s.id = spm_id
        AND (
          public.current_user_role() = 'ADMIN'
          OR (public.current_user_role() = 'BENDAHARA' AND s.skpd_id = public.current_user_skpd_id())
        )
    )
  );

DROP POLICY IF EXISTS spm_dokumen_update_policy ON public.spm_dokumen_persyaratan;
CREATE POLICY spm_dokumen_update_policy ON public.spm_dokumen_persyaratan
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.spms s
      WHERE s.id = spm_id
        AND (
          public.current_user_role() = 'ADMIN'
          OR (public.current_user_role() = 'BENDAHARA' AND s.skpd_id = public.current_user_skpd_id() AND s.status IN ('Draft', 'Menunggu Upload', 'Revisi PPK', 'Ditolak BUD'))
          OR (public.current_user_role() = 'PPK' AND s.skpd_id = public.current_user_skpd_id() AND s.status = 'Menunggu Verifikasi PPK')
          OR (public.current_user_role() = 'BUD' AND s.status = 'Menunggu Verifikasi BUD')
        )
    )
  );

-- Histori status: baca mengikuti SPM, tambah hanya via workflow/user aktif
DROP POLICY IF EXISTS spm_histori_select_policy ON public.spm_histori_status;
CREATE POLICY spm_histori_select_policy ON public.spm_histori_status
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.spms s
      WHERE s.id = spm_id
        AND s.is_deleted = false
        AND (
          public.current_user_role() IN ('ADMIN', 'BUD')
          OR (public.current_user_role() IN ('PPK', 'BENDAHARA') AND s.skpd_id = public.current_user_skpd_id())
        )
    )
  );

DROP POLICY IF EXISTS spm_histori_insert_policy ON public.spm_histori_status;
CREATE POLICY spm_histori_insert_policy ON public.spm_histori_status
  FOR INSERT WITH CHECK (public.is_active_app_user());

-- Audit Trails: hanya ADMIN & BUD dapat membaca; append oleh user aktif
DROP POLICY IF EXISTS audit_trails_select_policy ON public.audit_trails;
CREATE POLICY audit_trails_select_policy ON public.audit_trails
  FOR SELECT USING (public.current_user_role() IN ('ADMIN', 'BUD'));

DROP POLICY IF EXISTS audit_trails_insert_policy ON public.audit_trails;
CREATE POLICY audit_trails_insert_policy ON public.audit_trails
  FOR INSERT WITH CHECK (public.is_active_app_user());

-- Notifications: scoped per role & SKPD
DROP POLICY IF EXISTS notifications_select_policy ON public.notifications;
CREATE POLICY notifications_select_policy ON public.notifications
  FOR SELECT USING (
    public.is_active_app_user() AND (
      public.current_user_role() = 'ADMIN'
      OR (
        (role_target IS NULL OR role_target = public.current_user_role())
        AND (skpd_id IS NULL OR public.current_user_role() = 'BUD' OR skpd_id = public.current_user_skpd_id())
      )
    )
  );

DROP POLICY IF EXISTS notifications_update_read_policy ON public.notifications;
CREATE POLICY notifications_update_read_policy ON public.notifications
  FOR UPDATE USING (
    public.current_user_role() = 'ADMIN'
    OR (
      (role_target IS NULL OR role_target = public.current_user_role())
      AND (skpd_id IS NULL OR public.current_user_role() = 'BUD' OR skpd_id = public.current_user_skpd_id())
    )
  );

-- ----------------------------------------------------------------------------
-- 9. PRIVATE STORAGE BUCKETS & POLICIES
-- Path wajib: <skpd_id>/<spm_id>/<nama_file.pdf>
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('spm-documents', 'spm-documents', false, 10485760, ARRAY['application/pdf', 'image/png', 'image/jpeg']),
  ('sp2d-documents', 'sp2d-documents', false, 10485760, ARRAY['application/pdf'])
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- SPM documents: baca sesuai role/SKPD
DROP POLICY IF EXISTS spm_docs_storage_read ON storage.objects;
CREATE POLICY spm_docs_storage_read ON storage.objects
  FOR SELECT USING (
    bucket_id = 'spm-documents' AND (
      public.current_user_role() IN ('ADMIN', 'BUD')
      OR (
        public.current_user_role() IN ('PPK', 'BENDAHARA')
        AND (storage.foldername(name))[1] = public.current_user_skpd_id()
      )
    )
  );

-- SPM documents: unggah oleh Bendahara SKPD sendiri atau Admin
DROP POLICY IF EXISTS spm_docs_storage_insert ON storage.objects;
CREATE POLICY spm_docs_storage_insert ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'spm-documents' AND (
      public.current_user_role() = 'ADMIN'
      OR (
        public.current_user_role() = 'BENDAHARA'
        AND (storage.foldername(name))[1] = public.current_user_skpd_id()
      )
    )
  );

-- SP2D documents: baca oleh Admin, BUD, atau SKPD pemilik
DROP POLICY IF EXISTS sp2d_docs_storage_read ON storage.objects;
CREATE POLICY sp2d_docs_storage_read ON storage.objects
  FOR SELECT USING (
    bucket_id = 'sp2d-documents' AND (
      public.current_user_role() IN ('ADMIN', 'BUD')
      OR (
        public.current_user_role() IN ('PPK', 'BENDAHARA')
        AND (storage.foldername(name))[1] = public.current_user_skpd_id()
      )
    )
  );

-- SP2D documents: unggah hanya oleh BUD atau Admin
DROP POLICY IF EXISTS sp2d_docs_storage_insert ON storage.objects;
CREATE POLICY sp2d_docs_storage_insert ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'sp2d-documents' AND public.current_user_role() IN ('ADMIN', 'BUD')
  );

-- ----------------------------------------------------------------------------
-- 10. SEED REFERENSI MINIMUM (NON-DESTRUCTIVE)
-- ----------------------------------------------------------------------------
INSERT INTO public.roles (id, nama_role, deskripsi) VALUES
  ('ADMIN', 'Administrator Sistem', 'Mengelola master data, akun pengguna, konfigurasi sistem, dan pengawasan audit.'),
  ('BUD', 'Kuasa BUD BPKAD', 'Memvalidasi SPM lintas SKPD, menerbitkan SP2D, dan menyelesaikan pencairan.'),
  ('PPK', 'PPK SKPD', 'Memverifikasi kelengkapan dan keabsahan SPM internal SKPD.'),
  ('BENDAHARA', 'Bendahara Pengeluaran', 'Membuat draf SPM dan mengunggah dokumen persyaratan SKPD.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.system_settings (id, nama_aplikasi, tahun_anggaran, pemerintah_daerah)
VALUES (1, 'Sistem Informasi Surat Perintah Membayar (SPM)', 2026, 'Pemerintah Daerah')
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 11. VALIDASI PASCA-MIGRASI (JALANKAN UNTUK VERIFIKASI)
-- ----------------------------------------------------------------------------
-- Cek seluruh tabel & status RLS:
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
    'roles', 'skpds', 'users', 'pejabats', 'system_settings',
    'kategori_spms', 'sumber_pembiayaans', 'jenis_dokumens',
    'bank_pencairans', 'spms', 'spm_dokumen_persyaratan',
    'spm_histori_status', 'audit_trails', 'notifications'
  )
ORDER BY tablename;

-- Cek bucket storage private:
SELECT id, name, public, file_size_limit
FROM storage.buckets
WHERE id IN ('spm-documents', 'sp2d-documents');

-- Cek jumlah kebijakan RLS terpasang:
SELECT tablename, count(*) AS policy_count
FROM pg_policies
WHERE schemaname = 'public'
GROUP BY tablename
ORDER BY tablename;
