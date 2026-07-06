import { z } from "zod";

export const workExperienceSchema = z.object({
  id: z.string(),
  title: z.string().trim().min(2, "Jabatan wajib diisi."),
  company: z.string().trim().min(2, "Perusahaan wajib diisi."),
  location: z.string().trim().min(2, "Lokasi wajib diisi."),
  period: z.string().trim().min(4, "Periode wajib diisi."),
  achievements: z
    .string()
    .trim()
    .min(30, "Tulis minimal satu pencapaian atau tanggung jawab."),
});

export const applicationSchema = z.object({
  companyName: z.string().trim().min(2, "Nama perusahaan minimal 2 karakter."),
  jobTitle: z.string().trim().min(3, "Posisi harus diisi minimal 3 karakter."),
  city: z.string().trim().min(2, "Lokasi harus diisi."),
  sourceUrl: z
    .string()
    .trim()
    .url("Tautan loker harus berupa URL valid.")
    .or(z.literal("")),
  appliedAt: z.string().refine((value) => !Number.isNaN(Date.parse(value)), {
    message: "Tanggal melamar tidak valid.",
  }),
  notes: z.string().trim().max(160, "Catatan maksimal 160 karakter.").optional(),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter."),
  email: z.string().trim().email("Format email belum valid."),
  phone: z.string().trim().min(8, "Nomor telepon/WhatsApp wajib diisi."),
  location: z.string().trim().min(4, "Domisili minimal kota dan provinsi."),
  linkedin: z
    .string()
    .trim()
    .url("Tautan LinkedIn harus berupa URL valid.")
    .or(z.literal("")),
  professionalSummary: z
    .string()
    .trim()
    .min(120, "Ringkasan profesional minimal 120 karakter."),
  workExperiences: z
    .array(workExperienceSchema)
    .min(1, "Minimal satu pengalaman kerja wajib diisi."),
  education: z
    .string()
    .trim()
    .min(40, "Riwayat pendidikan wajib diisi."),
  hardSkills: z
    .string()
    .trim()
    .min(20, "Hard skills wajib diisi dengan keyword relevan."),
  softSkills: z
    .string()
    .trim()
    .min(12, "Soft skills wajib diisi."),
  certifications: z.string().trim().optional(),
  targetRole: z.string().trim().min(3, "Posisi target harus diisi."),
  targetCompany: z.string().trim().min(2, "Perusahaan target harus diisi."),
  jobDescription: z
    .string()
    .trim()
    .min(40, "Deskripsi loker minimal 40 karakter untuk analisis ATS."),
});

export type ApplicationInput = z.infer<typeof applicationSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type WorkExperienceInput = z.infer<typeof workExperienceSchema>;
