"use client";

import {
  Check,
  ClipboardCheck,
  ClipboardList,
  Copy,
  Crown,
  Download,
  FileText,
  LinkIcon,
  LogIn,
  Plus,
  Sparkles,
  Zap,
} from "lucide-react";
import { DragEvent, FormEvent, useEffect, useMemo, useState } from "react";
import {
  ApplicationCard,
  JobStatus,
  initialApplications,
  statusLabels,
} from "@/lib/data";
import {
  ApplicationInput,
  ProfileInput,
  WorkExperienceInput,
  applicationSchema,
  profileSchema,
} from "@/lib/validations";

type Tab = "input" | "tracker" | "ats";
type FieldErrors<T> = Partial<Record<keyof T, string>>;
type ProfileTextField =
  | "name"
  | "email"
  | "phone"
  | "location"
  | "linkedin"
  | "targetRole"
  | "targetCompany";

const applicationStorageKey = "lamar-in-applications-v2";
const premiumStorageKey = "lamar-in-premium";
const profileStorageKey = "lamar-in-profile-v2";
const freeSlotLimit = 15;

const emptyApplication: ApplicationInput = {
  companyName: "",
  jobTitle: "",
  city: "Bandung",
  sourceUrl: "",
  appliedAt: new Date().toISOString().slice(0, 10),
  notes: "",
};

const defaultProfile: ProfileInput = {
  name: "Alya Pratama",
  email: "alya.pratama@email.com",
  phone: "+62 812-3456-7890",
  location: "Bandung, Jawa Barat",
  linkedin: "https://linkedin.com/in/alyapratama",
  professionalSummary:
    "Fresh graduate Sistem Informasi dengan fokus pada pengembangan produk digital mobile-first. Berpengalaman membangun dashboard akademik, menulis dokumentasi produk, melakukan pengujian manual, dan menerjemahkan kebutuhan pengguna menjadi fitur yang mudah digunakan. Memiliki ketertarikan kuat pada frontend engineering, kualitas UI, dan kolaborasi lintas tim.",
  workExperiences: [
    {
      id: "exp-1",
      title: "Frontend Developer Intern",
      company: "Kampus Digital Lab",
      location: "Bandung",
      period: "Jan 2026 - Jun 2026",
      achievements:
        "Membangun 8 halaman dashboard akademik menggunakan React, Next.js, dan TypeScript.\nMengurangi waktu pencarian data mahasiswa hingga 35% melalui perbaikan struktur filter dan tabel.\nMenulis dokumentasi komponen UI untuk mempercepat onboarding anggota tim baru.",
    },
    {
      id: "exp-2",
      title: "Asisten Praktikum Sistem Informasi",
      company: "Universitas Contoh",
      location: "Bandung",
      period: "Agu 2025 - Des 2025",
      achievements:
        "Membimbing 40+ mahasiswa dalam praktikum basis data dan pemrograman web.\nMembuat materi latihan SQL dan debugging frontend untuk meningkatkan pemahaman kelas.",
    },
  ],
  education:
    "S1 Sistem Informasi - Universitas Contoh, Bandung | 2022 - 2026\nIPK: 3.72/4.00\nPencapaian: Finalis kompetisi produk digital tingkat kampus.",
  hardSkills:
    "React, Next.js, TypeScript, JavaScript, SQL, HTML, CSS, Git, Manual Testing, UI Documentation",
  softSkills:
    "Komunikasi, kerja tim, problem solving, manajemen waktu, adaptasi cepat",
  certifications:
    "Dicoding Front-End Web Developer - Dicoding Indonesia | 2025\nGoogle UX Design Foundation - Coursera | 2025",
  targetRole: "Junior Frontend Developer",
  targetCompany: "Bogor EduTech Lab",
  jobDescription:
    "Membangun fitur web pembelajaran mobile-first dengan React, Next.js, TypeScript, UI aksesibel, dokumentasi komponen, pengujian manual, dan kolaborasi tim produk.",
};

function toFieldErrors<T>(error: {
  flatten: () => { fieldErrors: Record<string, string[]> };
}) {
  const flattened = error.flatten().fieldErrors;
  return Object.fromEntries(
    Object.entries(flattened).map(([key, messages]) => [key, messages[0]]),
  ) as FieldErrors<T>;
}

function daysSince(date: string) {
  const start = new Date(date).getTime();
  const now = new Date().getTime();
  return Math.floor((now - start) / 86_400_000);
}

function buildFollowUpTemplate(application: ApplicationCard, userName: string) {
  return `Yth. Tim Rekrutmen ${application.companyName},

Perkenalkan, saya ${userName}. Saya ingin menanyakan tindak lanjut lamaran saya untuk posisi ${application.jobTitle} yang saya kirimkan pada ${application.appliedAt}.

Saya masih sangat tertarik dengan kesempatan ini dan siap melengkapi informasi tambahan apabila dibutuhkan.

Terima kasih atas waktu dan perhatiannya.

Hormat saya,
${userName}`;
}

function extractKeywords(text: string) {
  const stopWords = new Set([
    "dan",
    "yang",
    "dengan",
    "untuk",
    "pada",
    "atau",
    "dalam",
    "serta",
    "the",
    "and",
    "for",
    "with",
  ]);

  return Array.from(
    new Set(
      text
        .toLowerCase()
        .replace(/[^a-z0-9+#.\s-]/g, " ")
        .split(/\s+/)
        .map((word) => word.trim())
        .filter((word) => word.length > 3 && !stopWords.has(word)),
    ),
  ).slice(0, 40);
}

function buildAtsScore(profile: ProfileInput) {
  const cvText = [
    profile.professionalSummary,
    profile.workExperiences
      .map((experience) =>
        [
          experience.title,
          experience.company,
          experience.location,
          experience.period,
          experience.achievements,
        ].join(" "),
      )
      .join(" "),
    profile.education,
    profile.hardSkills,
    profile.softSkills,
    profile.certifications ?? "",
  ]
    .join(" ")
    .toLowerCase();
  const requiredKeywords = extractKeywords(profile.jobDescription);
  const matched = requiredKeywords.filter((keyword) => cvText.includes(keyword));
  const gaps = requiredKeywords
    .filter((keyword) => !cvText.includes(keyword))
    .slice(0, 8);
  const score =
    requiredKeywords.length === 0
      ? 0
      : Math.round((matched.length / requiredKeywords.length) * 100);

  return {
    score: Math.max(32, Math.min(98, score)),
    matched: matched.slice(0, 10),
    gaps,
  };
}

function createEmptyExperience(): WorkExperienceInput {
  return {
    id: `exp-${Date.now()}`,
    title: "",
    company: "",
    location: "",
    period: "",
    achievements: "",
  };
}

function achievementLines(text: string) {
  return text
    .split("\n")
    .map((line) => line.replace(/^[-•]\s*/, "").trim())
    .filter(Boolean);
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("input");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [applications, setApplications] =
    useState<ApplicationCard[]>(initialApplications);
  const [applicationForm, setApplicationForm] =
    useState<ApplicationInput>(emptyApplication);
  const [applicationErrors, setApplicationErrors] =
    useState<FieldErrors<ApplicationInput>>({});
  const [quotaMessage, setQuotaMessage] = useState("");
  const [selectedFollowUp, setSelectedFollowUp] =
    useState<ApplicationCard | null>(null);
  const [draggedApplicationId, setDraggedApplicationId] = useState<string | null>(
    null,
  );
  const [dragTargetStatus, setDragTargetStatus] = useState<JobStatus | null>(
    null,
  );
  const [profile, setProfile] = useState<ProfileInput>(defaultProfile);
  const [profileErrors, setProfileErrors] = useState<FieldErrors<ProfileInput>>(
    {},
  );
  const [atsResult, setAtsResult] = useState<{
    score: number;
    matched: string[];
    gaps: string[];
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const storedApplications = localStorage.getItem(applicationStorageKey);
    const storedPremium = localStorage.getItem(premiumStorageKey);
    const storedProfile = localStorage.getItem(profileStorageKey);

    if (storedApplications) setApplications(JSON.parse(storedApplications));
    if (storedPremium) setIsPremium(storedPremium === "true");
    if (storedProfile) setProfile(JSON.parse(storedProfile));
  }, []);

  useEffect(() => {
    localStorage.setItem(applicationStorageKey, JSON.stringify(applications));
  }, [applications]);

  useEffect(() => {
    localStorage.setItem(premiumStorageKey, String(isPremium));
  }, [isPremium]);

  useEffect(() => {
    localStorage.setItem(profileStorageKey, JSON.stringify(profile));
  }, [profile]);

  const followUpCandidates = useMemo(
    () =>
      applications.filter(
        (application) =>
          application.status === "applied" && daysSince(application.appliedAt) > 7,
      ),
    [applications],
  );

  const canAddApplication = isPremium || applications.length < freeSlotLimit;
  const slotPercentage = isPremium
    ? 100
    : Math.min(100, Math.round((applications.length / freeSlotLimit) * 100));

  function handleCustomApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = applicationSchema.safeParse(applicationForm);
    if (!result.success) {
      setApplicationErrors(toFieldErrors<ApplicationInput>(result.error));
      return;
    }

    if (!canAddApplication) {
      setQuotaMessage(
        "Kuota gratis maksimal 15 lamaran aktif. Premium membuka slot tanpa batas.",
      );
      return;
    }

    const status: JobStatus = result.data.appliedAt ? "applied" : "wishlist";
    setApplicationErrors({});
    setApplications((current) => [
      {
        id: `manual-${Date.now()}`,
        status,
        notes: result.data.notes ?? "",
        updatedAt: new Date().toISOString().slice(0, 10),
        ...result.data,
      },
      ...current,
    ]);
    setQuotaMessage("Loker berhasil masuk ke Personal CRM.");
    setApplicationForm(emptyApplication);
    setActiveTab("tracker");
  }

  function moveApplication(id: string, status: JobStatus) {
    setApplications((current) =>
      current.map((application) =>
        application.id === id
          ? {
              ...application,
              status,
              updatedAt: new Date().toISOString().slice(0, 10),
            }
          : application,
      ),
    );
  }

  function handleDragStart(
    event: DragEvent<HTMLElement>,
    applicationId: string,
  ) {
    setDraggedApplicationId(applicationId);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", applicationId);
  }

  function handleColumnDragOver(
    event: DragEvent<HTMLDivElement>,
    status: JobStatus,
  ) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    setDragTargetStatus(status);
  }

  function handleColumnDrop(
    event: DragEvent<HTMLDivElement>,
    status: JobStatus,
  ) {
    event.preventDefault();
    const applicationId =
      event.dataTransfer.getData("text/plain") || draggedApplicationId;

    if (applicationId) {
      moveApplication(applicationId, status);
    }

    setDraggedApplicationId(null);
    setDragTargetStatus(null);
  }

  function clearDragState() {
    setDraggedApplicationId(null);
    setDragTargetStatus(null);
  }

  function runAtsChecker(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isPremium) {
      setProfileErrors({
        professionalSummary:
          "ATS Resume Checker aktif setelah Premium dinyalakan.",
      });
      return;
    }

    const result = profileSchema.safeParse(profile);
    if (!result.success) {
      setProfileErrors(toFieldErrors<ProfileInput>(result.error));
      setAtsResult(null);
      return;
    }

    setProfileErrors({});
    setAtsResult(buildAtsScore(result.data));
  }

  function updateWorkExperience(
    id: string,
    key: keyof WorkExperienceInput,
    value: string,
  ) {
    setProfile((current) => ({
      ...current,
      workExperiences: current.workExperiences.map((experience) =>
        experience.id === id ? { ...experience, [key]: value } : experience,
      ),
    }));
  }

  function addWorkExperience() {
    setProfile((current) => ({
      ...current,
      workExperiences: [...current.workExperiences, createEmptyExperience()],
    }));
  }

  function removeWorkExperience(id: string) {
    setProfile((current) => ({
      ...current,
      workExperiences:
        current.workExperiences.length === 1
          ? current.workExperiences
          : current.workExperiences.filter((experience) => experience.id !== id),
    }));
  }

  async function copyFollowUp() {
    if (!selectedFollowUp) return;
    await navigator.clipboard.writeText(
      buildFollowUpTemplate(selectedFollowUp, profile.name),
    );
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  function printCvPdf() {
    window.print();
  }

  return (
    <main className="app-shell">
      <section className="top-bar" aria-label="Ringkasan Lamar.in">
        <div className="hero-copy">
          <p className="eyebrow">Lamar.in v2</p>
          <h1>Personal CRM untuk jobseeker mandiri.</h1>
          <p>
            Simpan loker dari mana saja, pantau follow-up, dan cek kesiapan CV
            tanpa biaya operasional berat.
          </p>
          <div className="mood-row" aria-label="Fokus aplikasi">
            <span>Zero-cost first</span>
            <span>Mobile CRM</span>
            <span>ATS-ready</span>
          </div>
        </div>
        <button
          className="login-button"
          type="button"
          onClick={() => setIsLoggedIn((value) => !value)}
          title="Masuk cepat"
        >
          {isLoggedIn ? <Check size={18} /> : <LogIn size={18} />}
          <span>{isLoggedIn ? profile.name.split(" ")[0] : "Masuk"}</span>
        </button>
      </section>

      <section className="insight-strip" aria-label="Status aplikasi">
        <div className="metric-card">
          <strong>{applications.length}</strong>
          <span>Lamaran aktif</span>
        </div>
        <div className="metric-card">
          <strong>{isPremium ? "∞" : Math.max(freeSlotLimit - applications.length, 0)}</strong>
          <span>Sisa slot</span>
          <i style={{ width: `${slotPercentage}%` }} />
        </div>
        <button
          className={isPremium ? "premium active" : "premium"}
          type="button"
          onClick={() => setIsPremium((value) => !value)}
          title="Ubah status Premium"
        >
          <Crown size={17} />
          <span>{isPremium ? "Premium" : "Free"}</span>
        </button>
      </section>

      {followUpCandidates.length ? (
        <button
          className="follow-up-alert"
          type="button"
          onClick={() => setSelectedFollowUp(followUpCandidates[0])}
        >
          <ClipboardCheck size={18} />
          {followUpCandidates.length} lamaran perlu follow-up
        </button>
      ) : null}

      {quotaMessage ? <p className="toast">{quotaMessage}</p> : null}

      {activeTab === "input" ? (
        <section className="screen" aria-labelledby="input-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Universal Job Input</p>
              <h2 id="input-title">Simpan loker dari mana saja</h2>
            </div>
            <span className="section-pill">
              <Zap size={14} />
              Max {isPremium ? "∞" : freeSlotLimit}
            </span>
          </div>

          <form className="quick-form" onSubmit={handleCustomApplication}>
            <div className="form-intro">
              <strong>Drop detail loker</strong>
              <span>LinkedIn, Glints, Instagram, grup WA, semuanya bisa.</span>
            </div>
            <input
              value={applicationForm.jobTitle}
              onChange={(event) =>
                setApplicationForm((current) => ({
                  ...current,
                  jobTitle: event.target.value,
                }))
              }
              placeholder="Judul posisi"
            />
            {applicationErrors.jobTitle ? (
              <small>{applicationErrors.jobTitle}</small>
            ) : null}
            <input
              value={applicationForm.companyName}
              onChange={(event) =>
                setApplicationForm((current) => ({
                  ...current,
                  companyName: event.target.value,
                }))
              }
              placeholder="Nama perusahaan"
            />
            {applicationErrors.companyName ? (
              <small>{applicationErrors.companyName}</small>
            ) : null}
            <div className="form-grid">
              <input
                value={applicationForm.city}
                onChange={(event) =>
                  setApplicationForm((current) => ({
                    ...current,
                    city: event.target.value,
                  }))
                }
                placeholder="Lokasi Jabar"
              />
              <input
                type="date"
                value={applicationForm.appliedAt}
                onChange={(event) =>
                  setApplicationForm((current) => ({
                    ...current,
                    appliedAt: event.target.value,
                  }))
                }
              />
            </div>
            {applicationErrors.city ? <small>{applicationErrors.city}</small> : null}
            {applicationErrors.appliedAt ? (
              <small>{applicationErrors.appliedAt}</small>
            ) : null}
            <label className="url-box">
              <LinkIcon size={18} />
              <input
                value={applicationForm.sourceUrl}
                onChange={(event) =>
                  setApplicationForm((current) => ({
                    ...current,
                    sourceUrl: event.target.value,
                  }))
                }
                placeholder="Link loker LinkedIn, Glints, Instagram"
              />
            </label>
            {applicationErrors.sourceUrl ? (
              <small>{applicationErrors.sourceUrl}</small>
            ) : null}
            <textarea
              rows={3}
              value={applicationForm.notes}
              onChange={(event) =>
                setApplicationForm((current) => ({
                  ...current,
                  notes: event.target.value,
                }))
              }
              placeholder="Catatan singkat"
            />
            {applicationErrors.notes ? <small>{applicationErrors.notes}</small> : null}
            <button className="primary-action" type="submit">
              <Plus size={18} />
              Masukkan ke CRM
            </button>
          </form>
        </section>
      ) : null}

      {activeTab === "tracker" ? (
        <section className="screen" aria-labelledby="tracker-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Universal Kanban Tracker</p>
              <h2 id="tracker-title">Pantau tiap proses</h2>
            </div>
            <span className="section-pill">{isPremium ? "Tanpa batas" : "Max 15"}</span>
          </div>

          <div className="kanban" aria-label="Papan status lamaran">
            {(Object.keys(statusLabels) as JobStatus[]).map((status) => (
              <div
                className={
                  dragTargetStatus === status
                    ? "kanban-column drop-ready"
                    : "kanban-column"
                }
                key={status}
                onDragOver={(event) => handleColumnDragOver(event, status)}
                onDragLeave={() => setDragTargetStatus(null)}
                onDrop={(event) => handleColumnDrop(event, status)}
              >
                <div className="column-title">
                  <strong>{statusLabels[status]}</strong>
                  <span>
                    {applications.filter((item) => item.status === status).length}
                  </span>
                </div>
                {applications
                  .filter((application) => application.status === status)
                  .map((application) => (
                    <article
                      className={
                        draggedApplicationId === application.id
                          ? "application-card dragging"
                          : "application-card"
                      }
                      draggable
                      key={application.id}
                      onDragStart={(event) =>
                        handleDragStart(event, application.id)
                      }
                      onDragEnd={clearDragState}
                    >
                      <h3>{application.jobTitle}</h3>
                      <p>{application.companyName}</p>
                      <span>{application.city}</span>
                      <small>Melamar: {application.appliedAt}</small>
                      {application.status === "applied" &&
                      daysSince(application.appliedAt) > 7 ? (
                        <button
                          className="mini-action"
                          type="button"
                          onClick={() => setSelectedFollowUp(application)}
                        >
                          Follow-up
                        </button>
                      ) : null}
                      <div className="status-actions">
                        {(Object.keys(statusLabels) as JobStatus[]).map(
                          (nextStatus) => (
                            <button
                              key={nextStatus}
                              type="button"
                              onClick={() =>
                                moveApplication(application.id, nextStatus)
                              }
                              title={`Pindahkan ke ${statusLabels[nextStatus]}`}
                              aria-label={`Pindahkan ke ${statusLabels[nextStatus]}`}
                              className={
                                nextStatus === application.status ? "selected" : ""
                              }
                            >
                              {statusLabels[nextStatus].slice(0, 1)}
                            </button>
                          ),
                        )}
                      </div>
                    </article>
                  ))}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {activeTab === "ats" ? (
        <section className="screen" aria-labelledby="ats-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Premium ATS Checker</p>
              <h2 id="ats-title">Bandingkan CV dengan loker</h2>
            </div>
            <span className="section-pill">{isPremium ? "Aktif" : "Terkunci"}</span>
          </div>

          <form className="ai-form" onSubmit={runAtsChecker}>
            <div className="form-intro">
              <strong>Keyword match</strong>
              <span>Isi section CV standar agar PDF lebih mudah dibaca ATS.</span>
            </div>
            {(
              [
                ["name", "Nama"],
                ["email", "Email"],
                ["phone", "No. Telepon/WhatsApp"],
                ["location", "Domisili"],
                ["linkedin", "LinkedIn"],
                ["targetRole", "Posisi target"],
                ["targetCompany", "Perusahaan target"],
              ] as [ProfileTextField, string][]
            ).map(([key, label]) => (
              <label key={key}>
                <span>{label}</span>
                <input
                  value={profile[key]}
                  onChange={(event) =>
                    setProfile((current) => ({
                      ...current,
                      [key]: event.target.value,
                    }))
                  }
                />
                {profileErrors[key] ? <small>{profileErrors[key]}</small> : null}
              </label>
            ))}
            <label>
              <span>Ringkasan Profesional</span>
              <textarea
                rows={5}
                value={profile.professionalSummary}
                onChange={(event) =>
                  setProfile((current) => ({
                    ...current,
                    professionalSummary: event.target.value,
                  }))
                }
              />
              {profileErrors.professionalSummary ? (
                <small>{profileErrors.professionalSummary}</small>
              ) : null}
            </label>
            <label>
              <span>Pengalaman Kerja</span>
            </label>
            <div className="experience-list">
              {profile.workExperiences.map((experience, index) => (
                <article className="experience-editor" key={experience.id}>
                  <div className="experience-editor-header">
                    <strong>Pengalaman {index + 1}</strong>
                    <button
                      type="button"
                      onClick={() => removeWorkExperience(experience.id)}
                      disabled={profile.workExperiences.length === 1}
                    >
                      Hapus
                    </button>
                  </div>
                  <input
                    value={experience.title}
                    onChange={(event) =>
                      updateWorkExperience(
                        experience.id,
                        "title",
                        event.target.value,
                      )
                    }
                    placeholder="Jabatan / Posisi"
                  />
                  <div className="form-grid">
                    <input
                      value={experience.company}
                      onChange={(event) =>
                        updateWorkExperience(
                          experience.id,
                          "company",
                          event.target.value,
                        )
                      }
                      placeholder="Perusahaan"
                    />
                    <input
                      value={experience.location}
                      onChange={(event) =>
                        updateWorkExperience(
                          experience.id,
                          "location",
                          event.target.value,
                        )
                      }
                      placeholder="Lokasi"
                    />
                  </div>
                  <input
                    value={experience.period}
                    onChange={(event) =>
                      updateWorkExperience(
                        experience.id,
                        "period",
                        event.target.value,
                      )
                    }
                    placeholder="Periode, contoh: Jan 2026 - Jun 2026"
                  />
                  <textarea
                    rows={5}
                    value={experience.achievements}
                    onChange={(event) =>
                      updateWorkExperience(
                        experience.id,
                        "achievements",
                        event.target.value,
                      )
                    }
                    placeholder="Tulis tiap pencapaian di baris baru. Contoh: Meningkatkan efisiensi proses hingga 35%."
                  />
                </article>
              ))}
              {profileErrors.workExperiences ? (
                <small>{profileErrors.workExperiences}</small>
              ) : null}
              <button
                className="secondary-action"
                type="button"
                onClick={addWorkExperience}
              >
                <Plus size={17} />
                Tambah pengalaman
              </button>
            </div>
            <label>
              <span>Riwayat Pendidikan</span>
              <textarea
                rows={4}
                value={profile.education}
                onChange={(event) =>
                  setProfile((current) => ({
                    ...current,
                    education: event.target.value,
                  }))
                }
              />
              {profileErrors.education ? (
                <small>{profileErrors.education}</small>
              ) : null}
            </label>
            <label>
              <span>Hard Skills / Technical Skills</span>
              <textarea
                rows={3}
                value={profile.hardSkills}
                onChange={(event) =>
                  setProfile((current) => ({
                    ...current,
                    hardSkills: event.target.value,
                  }))
                }
              />
              {profileErrors.hardSkills ? (
                <small>{profileErrors.hardSkills}</small>
              ) : null}
            </label>
            <label>
              <span>Soft Skills</span>
              <textarea
                rows={3}
                value={profile.softSkills}
                onChange={(event) =>
                  setProfile((current) => ({
                    ...current,
                    softSkills: event.target.value,
                  }))
                }
              />
              {profileErrors.softSkills ? (
                <small>{profileErrors.softSkills}</small>
              ) : null}
            </label>
            <label>
              <span>Sertifikasi & Pelatihan</span>
              <textarea
                rows={3}
                value={profile.certifications ?? ""}
                onChange={(event) =>
                  setProfile((current) => ({
                    ...current,
                    certifications: event.target.value,
                  }))
                }
              />
            </label>
            <label>
              <span>Deskripsi kualifikasi loker</span>
              <textarea
                rows={6}
                value={profile.jobDescription}
                onChange={(event) =>
                  setProfile((current) => ({
                    ...current,
                    jobDescription: event.target.value,
                  }))
                }
              />
              {profileErrors.jobDescription ? (
                <small>{profileErrors.jobDescription}</small>
              ) : null}
            </label>
            <button className="primary-action" type="submit">
              <Sparkles size={18} />
              Cek kesiapan ATS
            </button>
          </form>

          {atsResult ? (
            <article className="ai-result">
              <div className="score-ring">
                <strong>{atsResult.score}</strong>
                <span>ATS</span>
              </div>
              <div>
                <h3>Keyword cocok</h3>
                <p>
                  {atsResult.matched.length
                    ? atsResult.matched.join(", ")
                    : "Belum ada keyword yang cocok."}
                </p>
                <h3>Keyword perlu ditambahkan</h3>
                <p>
                  {atsResult.gaps.length
                    ? atsResult.gaps.join(", ")
                    : "CV sudah selaras dengan deskripsi loker."}
                </p>
              </div>
            </article>
          ) : null}

          <article className="cv-panel">
            <div className="cv-panel-header">
              <div>
                <p className="eyebrow">ATS Friendly CV</p>
                <h2>Template CV siap PDF</h2>
              </div>
              <button type="button" onClick={printCvPdf}>
                <Download size={17} />
                Simpan PDF
              </button>
            </div>
            <section className="cv-template" aria-label="Preview CV ATS">
              <header>
                <h1>{profile.name}</h1>
                <p>
                  {profile.phone} | {profile.email} | {profile.location}
                </p>
                {profile.linkedin ? <p>{profile.linkedin}</p> : null}
              </header>
              <div>
                <h2>Ringkasan Profesional</h2>
                <p>{profile.professionalSummary}</p>
              </div>
              <div>
                <h2>Pengalaman Kerja</h2>
                {profile.workExperiences.map((experience) => (
                  <article className="cv-experience" key={experience.id}>
                    <h3>{experience.title}</h3>
                    <p>
                      {experience.company}, {experience.location} |{" "}
                      {experience.period}
                    </p>
                    <ul>
                      {achievementLines(experience.achievements).map(
                        (achievement) => (
                          <li key={achievement}>{achievement}</li>
                        ),
                      )}
                    </ul>
                  </article>
                ))}
              </div>
              <div>
                <h2>Pendidikan</h2>
                <pre>{profile.education}</pre>
              </div>
              <div>
                <h2>Keahlian</h2>
                <p>
                  <strong>Hard Skills:</strong> {profile.hardSkills}
                </p>
                <p>
                  <strong>Soft Skills:</strong> {profile.softSkills}
                </p>
              </div>
              {profile.certifications ? (
                <div>
                  <h2>Sertifikasi & Pelatihan</h2>
                  <pre>{profile.certifications}</pre>
                </div>
              ) : null}
            </section>
          </article>
        </section>
      ) : null}

      {selectedFollowUp ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <article className="modal-card">
            <h2>Template follow-up</h2>
            <pre>{buildFollowUpTemplate(selectedFollowUp, profile.name)}</pre>
            <div className="modal-actions">
              <button type="button" onClick={copyFollowUp}>
                <Copy size={17} />
                {copied ? "Tersalin" : "Salin"}
              </button>
              <button type="button" onClick={() => setSelectedFollowUp(null)}>
                Tutup
              </button>
            </div>
          </article>
        </div>
      ) : null}

      <nav className="bottom-nav" aria-label="Navigasi utama">
        <button
          className={activeTab === "input" ? "active" : ""}
          type="button"
          onClick={() => setActiveTab("input")}
        >
          <Plus size={20} />
          <span>Input</span>
        </button>
        <button
          className={activeTab === "tracker" ? "active" : ""}
          type="button"
          onClick={() => setActiveTab("tracker")}
        >
          <ClipboardList size={20} />
          <span>Tracker</span>
        </button>
        <button
          className={activeTab === "ats" ? "active" : ""}
          type="button"
          onClick={() => setActiveTab("ats")}
        >
          <FileText size={20} />
          <span>ATS</span>
        </button>
      </nav>
    </main>
  );
}
