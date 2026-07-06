export type WorkMode = "WFO" | "Hybrid" | "Remote";
export type JobStatus = "wishlist" | "applied" | "interview" | "offering" | "rejected";

export type Job = {
  id: string;
  company: string;
  role: string;
  city: string;
  workMode: WorkMode;
  salary: string;
  tags: string[];
  match: number;
  description: string;
  source?: string;
  externalUrl?: string;
};

export type ApplicationCard = {
  id: string;
  companyName: string;
  jobTitle: string;
  city: string;
  sourceUrl: string;
  status: JobStatus;
  appliedAt: string;
  updatedAt: string;
  notes: string;
};

export const jobs: Job[] = [
  {
    id: "bdg-product-ops",
    company: "Ruang Karya Bandung",
    role: "Product Operations Associate",
    city: "Bandung",
    workMode: "Hybrid",
    salary: "Rp5,5 jt - Rp7 jt",
    tags: ["Fresh graduate", "SaaS", "Excel"],
    match: 92,
    description:
      "Mengelola pipeline operasional produk, dokumentasi proses, dan koordinasi lintas tim untuk layanan digital lokal.",
  },
  {
    id: "bks-cs-tech",
    company: "Bekasi Smart Commerce",
    role: "Customer Success Specialist",
    city: "Bekasi",
    workMode: "WFO",
    salary: "Rp4,8 jt - Rp6,2 jt",
    tags: ["Komunikasi", "CRM", "E-commerce"],
    match: 87,
    description:
      "Mendampingi merchant, membaca data komplain, dan memastikan onboarding pengguna berjalan lancar.",
  },
  {
    id: "bgr-junior-fe",
    company: "Bogor EduTech Lab",
    role: "Junior Frontend Developer",
    city: "Bogor",
    workMode: "Remote",
    salary: "Rp6 jt - Rp8,5 jt",
    tags: ["React", "Next.js", "UI"],
    match: 95,
    description:
      "Membangun fitur web pembelajaran mobile-first dengan React, Next.js, dan komponen UI yang aksesibel.",
  },
  {
    id: "dpk-content",
    company: "Depok Creative Hub",
    role: "Content Strategist Intern",
    city: "Depok",
    workMode: "Hybrid",
    salary: "Rp2,5 jt - Rp3,5 jt",
    tags: ["Magang", "Gen Z", "Copywriting"],
    match: 79,
    description:
      "Menyusun kalender konten, riset tren, dan menulis materi promosi untuk kampanye rekrutmen kreatif.",
  },
  {
    id: "cmi-qa",
    company: "Cimahi Healthware",
    role: "QA Tester Mobile",
    city: "Cimahi",
    workMode: "WFO",
    salary: "Rp5 jt - Rp6,8 jt",
    tags: ["Manual testing", "Mobile", "Bug report"],
    match: 84,
    description:
      "Melakukan pengujian aplikasi kesehatan, menulis laporan bug, dan memvalidasi pengalaman pengguna mobile.",
  },
];

export const initialApplications: ApplicationCard[] = [
  {
    id: "app-1",
    companyName: "Bogor EduTech Lab",
    jobTitle: "Junior Frontend Developer",
    city: "Bogor",
    sourceUrl: "https://example.com/bogor-edutech-frontend",
    status: "applied",
    appliedAt: "2026-06-25",
    updatedAt: "2026-06-25",
    notes: "CV sudah disesuaikan dengan React dan Next.js.",
  },
  {
    id: "app-2",
    companyName: "Ruang Karya Bandung",
    jobTitle: "Product Operations Associate",
    city: "Bandung",
    sourceUrl: "https://example.com/ruang-karya-product-ops",
    status: "interview",
    appliedAt: "2026-07-02",
    updatedAt: "2026-07-05",
    notes: "Siapkan studi kasus pipeline operasional.",
  },
];

export const statusLabels: Record<JobStatus, string> = {
  wishlist: "Incaran",
  applied: "Terkirim",
  interview: "Interview",
  offering: "Offering",
  rejected: "Rejected",
};

export const cities = [
  "Semua",
  "Bandung",
  "Bekasi",
  "Bogor",
  "Depok",
  "Cimahi",
] as const;
