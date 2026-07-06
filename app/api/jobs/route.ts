import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Job, jobs } from "@/lib/data";

type JoobleJob = {
  title?: string;
  company?: string;
  location?: string;
  snippet?: string;
  salary?: string;
  link?: string;
  type?: string;
  updated?: string;
};

const querySchema = z.object({
  keyword: z.string().trim().max(80).default(""),
  city: z.string().trim().max(40).default("Semua"),
});

const jabarCities = ["Bandung", "Bekasi", "Bogor", "Depok", "Cimahi"];

function filterLocalJobs(keyword: string, city: string) {
  const normalizedKeyword = keyword.toLowerCase();

  return jobs.filter((job) => {
    const matchesKeyword = [job.company, job.role, job.description, job.city]
      .join(" ")
      .toLowerCase()
      .includes(normalizedKeyword);
    const matchesCity = city === "Semua" || job.city === city;
    return matchesKeyword && matchesCity;
  });
}

function normalizeJoobleJob(job: JoobleJob, index: number): Job {
  const location = job.location?.split(",")[0]?.trim() || "Jawa Barat";
  const isRemote = /remote/i.test(`${job.location} ${job.type}`);
  const workMode = isRemote ? "Remote" : "WFO";

  return {
    id: `jooble-${index}-${job.link ?? job.title ?? "job"}`,
    company: job.company?.trim() || "Perusahaan tidak disebutkan",
    role: job.title?.trim() || "Posisi tidak disebutkan",
    city: location,
    workMode,
    salary: job.salary?.trim() || "Gaji tidak dicantumkan",
    tags: ["Jooble", workMode, job.updated ? "Terbaru" : "Agregator"],
    match: Math.max(72, 94 - index * 3),
    description:
      job.snippet
        ?.replace(/<[^>]+>/g, "")
        .replace(/\s+/g, " ")
        .trim() || "Deskripsi loker tersedia di sumber eksternal.",
    source: "Jooble",
    externalUrl: job.link,
  };
}

async function fetchJoobleJobs(keyword: string, city: string) {
  const apiKey = process.env.JOOBLE_API_KEY;
  if (!apiKey) return null;

  const location = city === "Semua" ? "Jawa Barat" : `${city}, Jawa Barat`;
  const response = await fetch(`https://jooble.org/api/${apiKey}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      keywords: keyword || "fresh graduate",
      location,
      page: 1,
    }),
    next: {
      revalidate: 900,
    },
  });

  if (!response.ok) {
    throw new Error(`Jooble API failed with ${response.status}`);
  }

  const payload = (await response.json()) as { jobs?: JoobleJob[] };
  return (payload.jobs ?? []).slice(0, 12).map(normalizeJoobleJob);
}

export async function GET(request: NextRequest) {
  const parsed = querySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Parameter pencarian tidak valid." },
      { status: 400 },
    );
  }

  const city = jabarCities.includes(parsed.data.city) ? parsed.data.city : "Semua";
  const keyword = parsed.data.keyword;
  const fallbackJobs = filterLocalJobs(keyword, city);

  try {
    const externalJobs = await fetchJoobleJobs(keyword, city);
    if (externalJobs?.length) {
      return NextResponse.json({
        jobs: externalJobs,
        source: "jooble",
        notice: "Loker diambil dari Jooble REST API.",
      });
    }

    return NextResponse.json({
      jobs: fallbackJobs,
      source: "local",
      notice:
        "JOOBLE_API_KEY belum tersedia atau hasil eksternal kosong. Menampilkan data lokal.",
    });
  } catch {
    return NextResponse.json({
      jobs: fallbackJobs,
      source: "local",
      notice: "API loker eksternal sedang tidak tersedia. Menampilkan data lokal.",
    });
  }
}
