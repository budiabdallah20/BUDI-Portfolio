import { z } from "zod";
import {
  fileNowContent,
  personalStatuses,
  publicHttpsUrl,
  type NowContentSource,
} from "@/data/human-side";
import { publicContentSignal, supabaseAnon } from "@/lib/supabase/server";

const line = z.string().trim().min(1).max(120);
const localized = z.strictObject({ en: line, fr: line });
export const nowSchema = z.strictObject({
  education: z.strictObject({
    subject: localized,
    university: localized,
    faculty: localized,
    level: localized,
    year: line,
  }),
  project: z.strictObject({
    name: line,
    arabicName: z.string().trim().max(120),
    status: localized,
    logo: z
      .string()
      .regex(
        /^\/images\/personal\/[a-z0-9][a-z0-9._-]*\.(?:svg|png|webp|jpg|jpeg)$/i,
      )
      .optional(),
    publicUrl: z
      .string()
      .trim()
      .max(500)
      .refine((value) => Boolean(publicHttpsUrl(value)))
      .optional(),
  }),
  learning: z.array(localized).max(10),
  location: z.strictObject({
    label: localized,
    flag: z.literal("egypt").optional(),
    timeZone: line.refine((value) => {
      try {
        return Boolean(new Intl.DateTimeFormat("en", { timeZone: value }));
      } catch {
        return false;
      }
    }),
  }),
  status: z.enum(personalStatuses),
});

export const databaseNowEnabled = () => process.env.BUDI_NOW_DATABASE === "1";

export async function readDatabaseNow(signal?: AbortSignal) {
  const query = supabaseAnon()
    .from("budi_now_content")
    .select("content,updated_on")
    .eq("id", "current");
  if (signal) query.abortSignal(signal);
  const { data, error } = await query.maybeSingle();
  if (error) throw new Error("BUDI Now is unavailable.");
  if (!data) return fileNowContent.read();
  return {
    ...nowSchema.parse(data.content),
    updatedOn: z.iso.date().parse(data.updated_on),
  };
}

export const siteNowContent: NowContentSource = {
  async read() {
    if (databaseNowEnabled()) {
      try {
        return await readDatabaseNow(publicContentSignal());
      } catch {
        /* The committed profile is the fallback. */
      }
    }
    return fileNowContent.read();
  },
};
