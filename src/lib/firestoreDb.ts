/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User as FirebaseUser } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
  query,
  where,
  limit,
  Timestamp,
  DocumentData,
} from "firebase/firestore";
import { db, BOOTSTRAPPED_ADMIN_EMAIL, handleFirestoreError, OperationType } from "./firebase";
import {
  SKPD,
  User,
  UserRole,
  Pejabat,
  SystemSettings,
  SPM,
  AuditTrail,
  Notification,
  KategoriSpmItem,
  SumberPembiayaanItem,
  JenisDokumenItem,
  BankPencairanItem,
} from "../types";
import {
  INITIAL_SKPD,
  INITIAL_PEJABAT,
  INITIAL_SETTINGS,
  INITIAL_KATEGORI_SPM,
  INITIAL_SUMBER_DANA,
  INITIAL_JENIS_DOKUMEN,
  INITIAL_BANK_PENCAIRAN,
  INITIAL_SPM,
  INITIAL_AUDIT,
  INITIAL_NOTIFICATIONS,
} from "../data/initialData";

// Defensive sanitization helpers matching firebase-blueprint.json limits verbatim
const cleanId = (val: string, fallback = "ID-1"): string => {
  const sanitized = String(val || "").replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 128);
  return sanitized.length > 0 ? sanitized : fallback;
};

const clip = (val: unknown, maxLen: number): string =>
  String(val ?? "").slice(0, maxLen);

const nonNegNum = (val: unknown): number => {
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? n : 0;
};

const omitUndefined = (obj: Record<string, unknown>): Record<string, unknown> => {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
};

export const isVerifiedAdminEmail = (fbUser: FirebaseUser | null): boolean =>
  Boolean(fbUser && fbUser.emailVerified && fbUser.email === BOOTSTRAPPED_ADMIN_EMAIL);

export const SETTINGS_DOC_PATH = "settings/system";
export const SEED_SENTINEL_PATH = "meta/seed_v1";

// Serialize helpers ensuring exact allowed keys & max lengths
export function toSettingsPayload(s: SystemSettings): Record<string, unknown> {
  const validLayouts = ["hero_card", "split_panel", "glassmorphism", "modern_government", "enterprise", "minimal"];
  const validEffects = ["rain", "snow", "particles", "floating", "gradient", "none"];
  return omitUndefined({
    nama_aplikasi: clip(s.nama_aplikasi || "e-SPM", 80),
    tahun_anggaran: Math.min(2100, Math.max(2000, Math.round(Number(s.tahun_anggaran) || 2026))),
    pemerintah_daerah: clip(s.pemerintah_daerah || "Pemerintah Daerah", 140),
    logo_url: s.logo_url ? (s.logo_url.startsWith("data:") && s.logo_url.length > 12000 ? "" : clip(s.logo_url, 12000)) : "",
    maintenance_mode: Boolean(s.maintenance_mode),
    login_layout: validLayouts.includes(s.login_layout || "") ? s.login_layout : "hero_card",
    login_effect: validEffects.includes(s.login_effect || "") ? s.login_effect : "none",
    login_animations_enabled: s.login_animations_enabled ?? true,
    login_background_url: s.login_background_url
      ? s.login_background_url.startsWith("data:") && s.login_background_url.length > 12000
        ? ""
        : clip(s.login_background_url, 12000)
      : "",
    theme_color_primary: s.theme_color_primary ? clip(s.theme_color_primary, 20) : "#059669",
    theme_color_secondary: s.theme_color_secondary ? clip(s.theme_color_secondary, 20) : "#10b981",
    theme_color_sidebar: s.theme_color_sidebar ? clip(s.theme_color_sidebar, 20) : "#1e293b",
    theme_color_header: s.theme_color_header ? clip(s.theme_color_header, 20) : "#ffffff",
    theme_color_login_btn: s.theme_color_login_btn ? clip(s.theme_color_login_btn, 20) : "#059669",
    updatedAt: serverTimestamp(),
  });
}

export function toSkpdPayload(item: SKPD, isCreate: boolean, existingCreatedAt?: unknown): Record<string, unknown> {
  return {
    id: cleanId(item.id),
    kode_skpd: clip(item.kode_skpd || item.id, 64),
    nama_skpd: clip(item.nama_skpd || "SKPD", 180),
    alamat: clip(item.alamat, 300),
    telepon: clip(item.telepon, 50),
    email: clip(item.email, 160),
    pimpinan: clip(item.pimpinan, 140),
    status: item.status === "Non-Aktif" ? "Non-Aktif" : "Aktif",
    createdAt: isCreate ? serverTimestamp() : existingCreatedAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

export function toPejabatPayload(item: Pejabat, isCreate: boolean, existingCreatedAt?: unknown): Record<string, unknown> {
  return {
    id: cleanId(item.id),
    nama: clip(item.nama || "Pejabat", 160),
    nip: clip(item.nip || "-", 40),
    jabatan: clip(item.jabatan || "-", 160),
    skpd_id: cleanId(item.skpd_id, "SKPD-4"),
    is_aktif: Boolean(item.is_aktif),
    createdAt: isCreate ? serverTimestamp() : existingCreatedAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

export function toKategoriPayload(item: KategoriSpmItem): Record<string, unknown> {
  return omitUndefined({
    id: cleanId(item.id),
    kode_kategori: clip(item.kode_kategori || item.id, 40),
    nama_kategori: clip(item.nama_kategori || "Kategori", 120),
    deskripsi: item.deskripsi !== undefined ? clip(item.deskripsi, 300) : "",
    status: item.status === "Non-Aktif" ? "Non-Aktif" : "Aktif",
    updatedAt: serverTimestamp(),
  });
}

export function toSumberPayload(item: SumberPembiayaanItem): Record<string, unknown> {
  return omitUndefined({
    id: cleanId(item.id),
    kode_sumber: clip(item.kode_sumber || item.id, 40),
    nama_sumber: clip(item.nama_sumber || "Sumber Dana", 140),
    deskripsi: item.deskripsi !== undefined ? clip(item.deskripsi, 300) : "",
    status: item.status === "Non-Aktif" ? "Non-Aktif" : "Aktif",
    updatedAt: serverTimestamp(),
  });
}

export function toJenisDokumenPayload(item: JenisDokumenItem): Record<string, unknown> {
  return omitUndefined({
    id: cleanId(item.id),
    kode_dokumen: clip(item.kode_dokumen || item.id, 40),
    nama_dokumen: clip(item.nama_dokumen || "Dokumen", 160),
    deskripsi: item.deskripsi !== undefined ? clip(item.deskripsi, 300) : "",
    required: Boolean(item.required),
    status: item.status === "Non-Aktif" ? "Non-Aktif" : "Aktif",
    updatedAt: serverTimestamp(),
  });
}

export function toBankPayload(item: BankPencairanItem): Record<string, unknown> {
  return omitUndefined({
    id: cleanId(item.id),
    nama_bank: clip(item.nama_bank || "Bank", 140),
    kode_bank: clip(item.kode_bank || "000", 20),
    jenis_bank: clip(item.jenis_bank || "Bank Umum", 100),
    status: item.status === "Non-Aktif" ? "Non-Aktif" : "Aktif",
    tanggal_dibuat: clip(item.tanggal_dibuat || new Date().toISOString().slice(0, 10), 30),
    keterangan: item.keterangan !== undefined ? clip(item.keterangan, 300) : "",
    updatedAt: serverTimestamp(),
  });
}

export function toAppUserPublicPayload(
  item: User,
  isCreate: boolean,
  existingCreatedAt?: unknown,
  authUid?: string
): Record<string, unknown> {
  const safeId = cleanId(item.id);
  const out: Record<string, unknown> = {
    id: safeId,
    username: clip(item.username || safeId, 64),
    nama_lengkap: clip(item.nama_lengkap || item.username || "Pengguna", 160),
    role_id: Object.values(UserRole).includes(item.role_id) ? item.role_id : UserRole.BENDAHARA,
    skpd_id: cleanId(item.skpd_id || "ALL", "ALL"),
    is_active: Boolean(item.is_active),
    foto: item.foto ? clip(item.foto, 600) : "",
    last_login: item.last_login ? clip(item.last_login, 40) : "",
    createdAt: isCreate ? serverTimestamp() : existingCreatedAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (authUid) {
    out.authUid = cleanId(authUid);
  }
  return out;
}

export function toSpmPayload(
  item: SPM,
  ownerUid: string,
  isCreate: boolean,
  existingCreatedAt?: unknown
): Record<string, unknown> {
  const safeDocs = (item.dokumen || []).slice(0, 25).map((d, idx) =>
    omitUndefined({
      id: clip(d.id || `D-${idx}`, 64),
      nama_dokumen: clip(d.nama_dokumen, 200),
      required: Boolean(d.required),
      file_name: d.file_name ? clip(d.file_name, 200) : undefined,
      file_size: d.file_size ? clip(d.file_size, 40) : undefined,
      status: d.status,
      catatan: d.catatan ? clip(d.catatan, 400) : undefined,
      updated_at: d.updated_at ? clip(d.updated_at, 40) : undefined,
    })
  );
  const safeHist = (item.histori || []).slice(-60).map((h) =>
    omitUndefined({
      status: h.status,
      tanggal: clip(h.tanggal, 40),
      aktor: clip(h.aktor, 160),
      catatan: h.catatan ? clip(h.catatan, 400) : undefined,
    })
  );

  return omitUndefined({
    id: cleanId(item.id),
    nomor_spm: clip(item.nomor_spm || item.id, 100),
    tanggal_spm: clip(item.tanggal_spm || new Date().toISOString().slice(0, 10), 30),
    skpd_id: cleanId(item.skpd_id, "SKPD-1"),
    kategori: clip(item.kategori || "UP", 100),
    sumber_dana: clip(item.sumber_dana || "APBD", 100),
    nominal: nonNegNum(item.nominal),
    potongan: nonNegNum(item.potongan),
    netto: nonNegNum(item.netto),
    penerima: clip(item.penerima || "-", 200),
    rekening_penerima: clip(item.rekening_penerima || "-", 80),
    bank: clip(item.bank || "-", 120),
    uraian: clip(item.uraian || "", 1000),
    status: item.status,
    dokumen: safeDocs,
    histori: safeHist,
    nomor_sp2d: item.nomor_sp2d ? clip(item.nomor_sp2d, 100) : undefined,
    tanggal_sp2d: item.tanggal_sp2d ? clip(item.tanggal_sp2d, 30) : undefined,
    file_sp2d: item.file_sp2d ? clip(item.file_sp2d, 200) : undefined,
    nominal_cair: item.nominal_cair !== undefined ? nonNegNum(item.nominal_cair) : undefined,
    is_deleted: item.is_deleted !== undefined ? Boolean(item.is_deleted) : undefined,
    deleted_at: item.deleted_at ? clip(item.deleted_at, 40) : undefined,
    ownerUid: cleanId(ownerUid),
    createdAt: isCreate ? serverTimestamp() : existingCreatedAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export function toAuditPayload(item: AuditTrail, actorUid: string): Record<string, unknown> {
  return {
    id: cleanId(item.id),
    timestamp: clip(item.timestamp || new Date().toISOString().replace("T", " ").slice(0, 19), 40),
    user_id: clip(item.user_id || actorUid, 128),
    user_nama: clip(item.user_nama || "Pengguna", 160),
    role_nama: clip(item.role_nama || "ADMIN", 60),
    action: item.action,
    details: clip(item.details || "-", 600),
    actorUid: cleanId(actorUid),
    createdAt: serverTimestamp(),
  };
}

export function toNotificationPayload(
  item: Notification,
  createdBy: string,
  isCreate: boolean,
  existingCreatedAt?: unknown
): Record<string, unknown> {
  return omitUndefined({
    id: cleanId(item.id),
    timestamp: clip(item.timestamp || new Date().toISOString().replace("T", " ").slice(0, 16), 40),
    title: clip(item.title || "Notifikasi", 140),
    message: clip(item.message || "-", 500),
    read: Boolean(item.read),
    type: item.type || "info",
    skpd_id: item.skpd_id ? cleanId(item.skpd_id) : undefined,
    role_target: item.role_target || undefined,
    createdBy: cleanId(createdBy),
    createdAt: isCreate ? serverTimestamp() : existingCreatedAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

// Public read of branding settings (Landing Page & Login)
export async function fetchPublicSettings(): Promise<SystemSettings | null> {
  try {
    const snap = await getDoc(doc(db, "settings", "system"));
    if (!snap.exists()) return null;
    const d = snap.data() as SystemSettings & { updatedAt?: Timestamp };
    const { updatedAt: _u, ...rest } = d;
    return rest;
  } catch (err) {
    // Do not crash public landing page if settings doc is not yet initialized
    console.warn("Public settings fetch skipped:", err);
    return null;
  }
}

export async function checkSeedStatus(): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, "meta", "seed_v1"));
    return snap.exists() && snap.data()?.initialized === true;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, SEED_SENTINEL_PATH);
  }
}

/**
 * Ensure the signed-in Google account has a synced /app_users/{uid} profile
 * and (if verified bootstrapped admin email) an /admins/{uid} record.
 */
export async function ensureAuthUserProfile(fbUser: FirebaseUser): Promise<{
  profile: User;
  isAdmin: boolean;
}> {
  const uid = cleanId(fbUser.uid);
  const bootstrappedAdmin = isVerifiedAdminEmail(fbUser);

  if (bootstrappedAdmin) {
    try {
      await setDoc(doc(db, "admins", uid), {
        email: clip(fbUser.email || BOOTSTRAPPED_ADMIN_EMAIL, 160),
        assignedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `admins/${uid}`);
    }
  }

  let existingSnap;
  try {
    existingSnap = await getDoc(doc(db, "app_users", uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `app_users/${uid}`);
  }

  const nowStr = new Date().toISOString().replace("T", " ").slice(0, 16);

  if (existingSnap.exists()) {
    const data = existingSnap.data() as DocumentData;
    try {
      await updateDoc(doc(db, "app_users", uid), {
        last_login: nowStr,
        foto: clip(fbUser.photoURL || data.foto || "", 600),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `app_users/${uid}`);
    }

    const roleId = bootstrappedAdmin ? UserRole.ADMIN : (data.role_id as UserRole);
    return {
      isAdmin: bootstrappedAdmin || roleId === UserRole.ADMIN,
      profile: {
        id: uid,
        username: String(data.username || fbUser.email?.split("@")[0] || "user"),
        password_hash: "",
        nama_lengkap: String(data.nama_lengkap || fbUser.displayName || "Pengguna"),
        email: fbUser.email || "",
        no_hp: "",
        role_id: roleId,
        skpd_id: String(data.skpd_id || (bootstrappedAdmin ? "ALL" : "SKPD-1")),
        foto: String(fbUser.photoURL || data.foto || ""),
        last_login: nowStr,
        is_active: bootstrappedAdmin ? true : Boolean(data.is_active),
      },
    };
  }

  // Create initial profile (Admin if bootstrapped email, otherwise inactive Bendahara pending Admin activation)
  const username = clip(
    (fbUser.email?.split("@")[0] || "pengguna").replace(/[^a-zA-Z0-9_.-]/g, "_"),
    64
  );
  const newUser: User = {
    id: uid,
    username,
    password_hash: "",
    nama_lengkap: clip(fbUser.displayName || username, 160),
    email: fbUser.email || "",
    no_hp: "-",
    role_id: bootstrappedAdmin ? UserRole.ADMIN : UserRole.BENDAHARA,
    skpd_id: bootstrappedAdmin ? "ALL" : "SKPD-1",
    foto: fbUser.photoURL || "",
    last_login: nowStr,
    is_active: bootstrappedAdmin,
  };

  try {
    await setDoc(
      doc(db, "app_users", uid),
      toAppUserPublicPayload(newUser, true, undefined, uid)
    );
    await setDoc(doc(db, "app_users", uid, "private", "contact"), {
      ownerUid: uid,
      email: clip(fbUser.email || "", 160),
      no_hp: "-",
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `app_users/${uid}`);
  }

  return { profile: newUser, isAdmin: bootstrappedAdmin };
}

/**
 * One-time explicit database initializer invoked by a verified Admin.
 * Populates all collections across the full website atomically with writeBatch.
 */
export async function seedInitialFirestoreDatabase(fbUser: FirebaseUser): Promise<void> {
  const uid = cleanId(fbUser.uid);
  try {
    const batch = writeBatch(db);

    batch.set(doc(db, "admins", uid), {
      email: clip(fbUser.email || BOOTSTRAPPED_ADMIN_EMAIL, 160),
      assignedAt: serverTimestamp(),
    });

    batch.set(doc(db, "settings", "system"), toSettingsPayload(INITIAL_SETTINGS));

    for (const skpd of INITIAL_SKPD) {
      batch.set(doc(db, "skpds", cleanId(skpd.id)), toSkpdPayload(skpd, true));
    }
    for (const p of INITIAL_PEJABAT) {
      batch.set(doc(db, "pejabats", cleanId(p.id)), toPejabatPayload(p, true));
    }
    for (const k of INITIAL_KATEGORI_SPM) {
      batch.set(doc(db, "kategori_spms", cleanId(k.id)), toKategoriPayload(k));
    }
    for (const s of INITIAL_SUMBER_DANA) {
      batch.set(doc(db, "sumber_danas", cleanId(s.id)), toSumberPayload(s));
    }
    for (const j of INITIAL_JENIS_DOKUMEN) {
      batch.set(doc(db, "jenis_dokumens", cleanId(j.id)), toJenisDokumenPayload(j));
    }
    for (const b of INITIAL_BANK_PENCAIRAN) {
      batch.set(doc(db, "bank_pencairans", cleanId(b.id)), toBankPayload(b));
    }
    for (const spm of INITIAL_SPM) {
      batch.set(doc(db, "spms", cleanId(spm.id)), toSpmPayload(spm, uid, true));
    }
    for (const a of INITIAL_AUDIT) {
      batch.set(doc(db, "audits", cleanId(a.id)), toAuditPayload(a, uid));
    }
    for (const n of INITIAL_NOTIFICATIONS) {
      batch.set(doc(db, "notifications", cleanId(n.id)), toNotificationPayload(n, uid, true));
    }

    batch.set(doc(db, "meta", "seed_v1"), {
      initialized: true,
      initializedBy: uid,
      initializedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, "seed_initial_database");
  }
}

export interface FullFirestoreSnapshot {
  settings: SystemSettings | null;
  skpds: SKPD[];
  users: User[];
  pejabats: Pejabat[];
  kategoriSpms: KategoriSpmItem[];
  sumberDanas: SumberPembiayaanItem[];
  jenisDokumens: JenisDokumenItem[];
  bankPencairans: BankPencairanItem[];
  spms: SPM[];
  audits: AuditTrail[];
  notifications: Notification[];
  createdAtMap: Record<string, Record<string, unknown>>;
  metaMap: Record<string, Record<string, Record<string, unknown>>>;
}

/**
 * Bounded one-time loader pulling all authorized collections for the active user.
 */
export async function loadAllFirestoreData(activeProfile: User): Promise<FullFirestoreSnapshot> {
  const isAdminOrBud = activeProfile.role_id === UserRole.ADMIN || activeProfile.role_id === UserRole.BUD;
  const createdAtMap: Record<string, Record<string, unknown>> = {};
  const metaMap: Record<string, Record<string, Record<string, unknown>>> = {};

  const safeList = async <T>(
    colName: string,
    constraints: Parameters<typeof query>[1][]
  ): Promise<T[]> => {
    try {
      const q = query(collection(db, colName), ...constraints);
      const snap = await getDocs(q);
      createdAtMap[colName] = {};
      metaMap[colName] = {};
      return snap.docs.map((d) => {
        const raw = d.data() as Record<string, unknown>;
        if (raw.createdAt) createdAtMap[colName][d.id] = raw.createdAt;
        metaMap[colName][d.id] = raw;
        return { ...raw, id: d.id } as T;
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, colName);
    }
  };

  const settings = await fetchPublicSettings();

  const skpds = await safeList<SKPD>(
    "skpds",
    isAdminOrBud ? [limit(100)] : [where("status", "==", "Aktif"), limit(100)]
  );
  const pejabats = await safeList<Pejabat>(
    "pejabats",
    isAdminOrBud ? [limit(100)] : [where("skpd_id", "==", activeProfile.skpd_id), limit(100)]
  );
  const kategoriSpms = await safeList<KategoriSpmItem>(
    "kategori_spms",
    isAdminOrBud ? [limit(100)] : [where("status", "==", "Aktif"), limit(100)]
  );
  const sumberDanas = await safeList<SumberPembiayaanItem>(
    "sumber_danas",
    isAdminOrBud ? [limit(100)] : [where("status", "==", "Aktif"), limit(100)]
  );
  const jenisDokumens = await safeList<JenisDokumenItem>(
    "jenis_dokumens",
    isAdminOrBud ? [limit(100)] : [where("status", "==", "Aktif"), limit(100)]
  );
  const bankPencairans = await safeList<BankPencairanItem>(
    "bank_pencairans",
    isAdminOrBud ? [limit(100)] : [where("status", "==", "Aktif"), limit(100)]
  );
  const rawUsers = await safeList<Record<string, unknown>>(
    "app_users",
    activeProfile.role_id === UserRole.ADMIN
      ? [limit(100)]
      : activeProfile.role_id === UserRole.BUD
        ? [where("is_active", "==", true), limit(100)]
        : [where("is_active", "==", true), where("skpd_id", "==", activeProfile.skpd_id), limit(100)]
  );

  // Attach private contact PII only for own profile or if Admin
  const users: User[] = await Promise.all(
    rawUsers.map(async (u) => {
      const uid = String(u.id);
      let email = "";
      let no_hp = "";
      if (activeProfile.role_id === UserRole.ADMIN || uid === activeProfile.id) {
        try {
          const privSnap = await getDoc(doc(db, "app_users", uid, "private", "contact"));
          if (privSnap.exists()) {
            email = String(privSnap.data()?.email || "");
            no_hp = String(privSnap.data()?.no_hp || "");
          }
        } catch {
          // Non-fatal if private contact not created yet
        }
      }
      return {
        id: uid,
        username: String(u.username || uid),
        password_hash: "",
        nama_lengkap: String(u.nama_lengkap || uid),
        email,
        no_hp,
        role_id: (u.role_id as UserRole) || UserRole.BENDAHARA,
        skpd_id: String(u.skpd_id || "SKPD-1"),
        foto: u.foto ? String(u.foto) : "",
        last_login: u.last_login ? String(u.last_login) : "",
        is_active: Boolean(u.is_active),
      };
    })
  );

  const spms = await safeList<SPM>(
    "spms",
    isAdminOrBud ? [limit(150)] : [where("skpd_id", "==", activeProfile.skpd_id), limit(150)]
  );

  const audits = isAdminOrBud ? await safeList<AuditTrail>("audits", [limit(150)]) : [];
  audits.sort((a, b) => (b.timestamp || "").localeCompare(a.timestamp || ""));

  const notifConstraints =
    activeProfile.role_id === UserRole.ADMIN
      ? [limit(100)]
      : activeProfile.role_id === UserRole.BUD
        ? [where("role_target", "==", UserRole.BUD), limit(100)]
        : [where("role_target", "==", activeProfile.role_id), where("skpd_id", "==", activeProfile.skpd_id), limit(100)];
  const notifications = await safeList<Notification>("notifications", notifConstraints);
  notifications.sort((a, b) => (b.timestamp || "").localeCompare(a.timestamp || ""));

  return {
    settings,
    skpds,
    users,
    pejabats,
    kategoriSpms,
    sumberDanas,
    jenisDokumens,
    bankPencairans,
    spms,
    audits,
    notifications,
    createdAtMap,
    metaMap,
  };
}

// Targeted single-record & collection diff sync helpers (Quota efficient)
export async function syncSettingsToFirestore(settings: SystemSettings) {
  try {
    await setDoc(doc(db, "settings", "system"), toSettingsPayload(settings));
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, SETTINGS_DOC_PATH);
  }
}

export async function syncAuditAppend(audit: AuditTrail, actorUid: string) {
  const id = cleanId(audit.id);
  try {
    await setDoc(doc(db, "audits", id), toAuditPayload({ ...audit, id }, actorUid));
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `audits/${id}`);
  }
}

export async function syncCollectionDiff<T extends { id: string }>(
  colName: string,
  prevItems: T[],
  nextItems: T[],
  buildPayload: (item: T, isCreate: boolean, existingCreatedAt?: unknown) => Record<string, unknown>,
  createdAtCache: Record<string, unknown>,
  allowDelete = true
): Promise<void> {
  const prevById = new Map<string, T>(prevItems.map((i) => [cleanId(i.id), i]));
  const nextById = new Map<string, T>(nextItems.map((i) => [cleanId(i.id), i]));

  for (const [id, item] of nextById.entries()) {
    const prev = prevById.get(id);
    const isCreate = !prev;
    if (!isCreate && JSON.stringify(prev) === JSON.stringify(item)) {
      continue; // Skip no-op writes for quota efficiency
    }
    try {
      const payload = buildPayload(item, isCreate, createdAtCache[id]);
      if (isCreate) {
        await setDoc(doc(db, colName, id), payload);
      } else {
        const updatePayload = { ...payload };
        delete updatePayload.id;
        delete updatePayload.createdAt;
        delete updatePayload.ownerUid;
        delete updatePayload.createdBy;
        await updateDoc(doc(db, colName, id), updatePayload);
      }
    } catch (err) {
      handleFirestoreError(
        err,
        isCreate ? OperationType.CREATE : OperationType.UPDATE,
        `${colName}/${id}`
      );
    }
  }

  if (allowDelete) {
    for (const id of prevById.keys()) {
      if (!nextById.has(id)) {
        try {
          await deleteDoc(doc(db, colName, id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `${colName}/${id}`);
        }
      }
    }
  }
}

export async function syncUserPrivateContact(userId: string, email: string, noHp: string, ownerUid: string) {
  const safeId = cleanId(userId);
  const path = `app_users/${safeId}/private/contact`;
  try {
    await setDoc(doc(db, "app_users", safeId, "private", "contact"), {
      ownerUid: cleanId(ownerUid),
      email: clip(email || "", 160),
      no_hp: clip(noHp || "", 40),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function syncNotificationReadState(notif: Notification) {
  const id = cleanId(notif.id);
  try {
    await updateDoc(doc(db, "notifications", id), {
      read: true,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `notifications/${id}`);
  }
}

export async function syncNotificationCreate(notif: Notification, actorUid: string) {
  const id = cleanId(notif.id);
  try {
    await setDoc(doc(db, "notifications", id), toNotificationPayload({ ...notif, id }, actorUid, true));
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `notifications/${id}`);
  }
}
