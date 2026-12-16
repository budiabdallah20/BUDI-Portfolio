import type { Lang } from "@/i18n/dictionaries";

export type Localized = Record<Lang, string>;
type ImageAsset = {
  src: string;
  alt: Localized;
  width: number;
  height: number;
};
export const personalStatuses = [
  "building",
  "studying",
  "learning",
  "available",
  "break",
] as const;
export type PersonalStatus = (typeof personalStatuses)[number];

export interface NowContent {
  education: {
    subject: Localized;
    university: Localized;
    faculty: Localized;
    level: Localized;
    year: string;
  };
  project: {
    name: string;
    arabicName: string;
    status: Localized;
    logo?: string;
    publicUrl?: string;
  };
  learning: readonly Localized[];
  location: { label: Localized; timeZone: string; flag?: "egypt" };
  status: PersonalStatus;
  updatedOn: string;
}

export interface NowContentSource {
  read(): NowContent | Promise<NowContent>;
}

export const nowContent: NowContent = {
  education: {
    subject: {
      en: "Mathematics & Computer Science",
      fr: "Mathématiques et informatique",
    },
    university: { en: "Suez University", fr: "Université de Suez" },
    faculty: { en: "Faculty of Science", fr: "Faculté des sciences" },
    level: { en: "Second Level", fr: "Deuxième niveau" },
    year: "2026–2027",
  },
  project: {
    name: "FINORA",
    arabicName: "فينورا",
    logo: "/images/personal/finora-lockup.svg",
    status: { en: "In development", fr: "En développement" },
  },
  learning: [
    { en: "Cybersecurity", fr: "Cybersécurité" },
    { en: "Software Engineering", fr: "Génie logiciel" },
  ],
  location: {
    label: { en: "Suez, Egypt", fr: "Suez, Égypte" },
    timeZone: "Africa/Cairo",
    flag: "egypt",
  },
  status: "building",
  updatedOn: "2026-12-13",
};

export const fileNowContent: NowContentSource = { read: () => nowContent };

// Record the confirmed public launch as an ISO civil date when evidence is available.
export const portfolioPublicLaunchDate: string | null = null;

interface Device {
  name: Localized;
  category: Localized;
  specs: readonly { label: Localized; value: Localized }[];
}
export interface SetupContent {
  laptop: Device;
  tools: readonly {
    label: Localized;
    names: readonly { name: string; icon?: string }[];
  }[];
}

export const setupContent: SetupContent = {
  laptop: {
    name: { en: "HP ProBook", fr: "HP ProBook" },
    category: { en: "Laptop", fr: "Ordinateur portable" },
    specs: [
      { label: { en: "Processor", fr: "Processeur" }, value: { en: "Intel Core i5", fr: "Intel Core i5" } },
      { label: { en: "Memory", fr: "Mémoire" }, value: { en: "16 GB RAM", fr: "16 Go de RAM" } },
      { label: { en: "Storage", fr: "Stockage" }, value: { en: "512 GB SSD", fr: "SSD de 512 Go" } },
    ],
  },
  tools: [
    {
      label: { en: "Edit & debug", fr: "Coder et déboguer" },
      names: [{ name: "VS Code", icon: "/icons/tech/vscode.svg" }],
    },
    {
      label: { en: "Version & ship", fr: "Versionner et publier" },
      names: [
        { name: "GitHub", icon: "/icons/tech/github.svg" },
        { name: "Vercel", icon: "/icons/tech/vercel-dark.svg" },
      ],
    },
    {
      label: { en: "Work with data", fr: "Travailler les données" },
      names: [{ name: "Supabase", icon: "/icons/tech/supabase-color.svg" }],
    },
  ],
};

export const milestoneKinds = [
  "website",
  "code",
  "repository",
  "deployment",
  "full-stack",
  "university",
  "team",
] as const;
export interface ProjectMilestone {
  kind: (typeof milestoneKinds)[number];
  projectSlug: string;
  title: Localized;
  createdOn?: string;
  screenshots?: { original: ImageAsset; current?: ImageAsset };
  originalStack?: readonly string[];
  story?: Localized;
  challenges?: Localized;
  lessons?: Localized;
  repositoryUrl?: string;
  liveUrl?: string;
}
export const projectMilestones: readonly ProjectMilestone[] = [{
  kind: "website",
  projectSlug: "budi-portfolio",
  title: { en: "Where it all started.", fr: "Là où tout a commencé." },
}];

export function milestonesFor(
  projectSlug: string,
  records = projectMilestones,
) {
  return records.filter((milestone) => milestone.projectSlug === projectSlug);
}

export function formatPersonalDate(
  date: string,
  lang: Lang,
  timeZone = "UTC",
): string {
  return new Intl.DateTimeFormat(lang, {
    dateStyle: "medium",
    timeZone,
  }).format(new Date(date));
}

export function publicHttpsUrl(value?: string): string | undefined {
  if (!value) return;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port ? url.href : undefined;
  } catch {
    return;
  }
}
