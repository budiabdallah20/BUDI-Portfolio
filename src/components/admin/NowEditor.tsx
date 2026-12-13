"use client";

import { useEffect, useState, type FormEvent } from "react";
import { adminSecret } from "./remote";
import {
  personalStatuses,
  type Localized,
  type NowContent,
  type PersonalStatus,
} from "@/data/human-side";

const fieldClass =
  "min-h-11 rounded border border-white/35 bg-[#1b1614] px-3 text-white";
const errors: Record<string, string> = {
  ownerSetup:
    "Configure a strong ADMIN_API_SECRET of at least 32 characters to enable BUDI Now editing.",
  unavailable:
    "Enable BUDI_NOW_DATABASE and apply its migration to save changes.",
  unauthorized: "Sign in to the owner dashboard again.",
  invalid:
    "Check the fields, time zone, local logo path and HTTPS project URL. Both languages are required.",
  error:
    "BUDI Now could not be reached. Reload to check whether your changes were saved.",
};

function TextField({
  name,
  label,
  value,
  optional = false,
}: {
  name: string;
  label: string;
  value?: string;
  optional?: boolean;
}) {
  return (
    <label className="grid gap-1 text-sm">
      {label}
      <input
        className={fieldClass}
        name={name}
        defaultValue={value}
        required={!optional}
      />
    </label>
  );
}

function LanguageFields({
  name,
  label,
  value,
}: {
  name: string;
  label: string;
  value: Localized;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <TextField name={name + ".en"} label={label + " (EN)"} value={value.en} />
      <TextField name={name + ".fr"} label={label + " (FR)"} value={value.fr} />
    </div>
  );
}

export default function NowEditor() {
  const [content, setContent] = useState<NowContent>();
  const [loading, setLoading] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [learning, setLearning] = useState<readonly Localized[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      try {
        const response = await fetch("/api/admin/budi-now", {
          headers: { "x-admin-secret": adminSecret() },
          cache: "no-store",
          signal: AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(18000),
          ]),
        });
        const body = (await response.json()) as {
          state: string;
          enabled?: boolean;
          content?: NowContent;
        };
        if (controller.signal.aborted) return;
        if (body.content) {
          setContent(body.content);
          setLearning(body.content.learning);
          setEnabled(Boolean(body.enabled));
        } else setError(errors[body.state] ?? errors.error);
      } catch {
        if (!controller.signal.aborted) setError(errors.error);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enabled || loading || !content) return;
    const form = new FormData(event.currentTarget);
    const text = (key: string) => String(form.get(key) ?? "").trim();
    const translated = (key: string): Localized => ({
      en: text(key + ".en"),
      fr: text(key + ".fr"),
    });
    const next: Omit<NowContent, "updatedOn"> = {
      education: {
        subject: translated("subject"),
        university: translated("university"),
        faculty: translated("faculty"),
        level: translated("level"),
        year: text("year"),
      },
      project: {
        name: text("project"),
        arabicName: text("arabicName"),
        logo: text("logo") || undefined,
        status: translated("projectStatus"),
        publicUrl: text("publicUrl") || undefined,
      },
      learning: learning
        .map((_, index) => translated("learning" + index))
        .filter((item) => item.en || item.fr),
      location: {
        label: translated("location"),
        timeZone: text("zone"),
        flag: form.has("flag") ? "egypt" : undefined,
      },
      status: text("status") as PersonalStatus,
    };
    setError("");
    setSaved(false);
    setLoading(true);
    try {
      const response = await fetch("/api/admin/budi-now", {
        method: "PUT",
        headers: {
          "x-admin-secret": adminSecret(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(next),
        signal: AbortSignal.timeout(35000),
      });
      const body = (await response.json()) as {
        state: string;
        content?: NowContent;
      };
      if (body.content) {
        setContent(body.content);
        setSaved(true);
      } else setError(errors[body.state] ?? errors.error);
    } catch {
      setError(errors.error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      className="max-w-4xl space-y-5 text-white"
      aria-labelledby="budi-now-editor-title"
    >
      <h2 className="text-2xl font-bold" id="budi-now-editor-title">
        BUDI Now
      </h2>
      {loading && (
        <p role="status">{content ? "Saving…" : "Loading BUDI Now…"}</p>
      )}
      {error && (
        <p role="alert" className="text-orange-200">
          {error}
        </p>
      )}
      {saved && <p role="status">BUDI Now saved.</p>}
      {content && (
        <>
          {!enabled && (
            <p>
              Showing the committed profile. Enable database persistence to edit
              it here.
            </p>
          )}
          <p>
            Last updated{" "}
            <time dateTime={content.updatedOn}>{content.updatedOn}</time>
          </p>
          <form onSubmit={save}>
            <fieldset disabled={!enabled || loading} className="space-y-5">
              <label className="grid max-w-xs gap-1 text-sm">
                Personal status
                <select
                  name="status"
                  defaultValue={content.status}
                  className={fieldClass}
                >
                  {personalStatuses.map((value) => (
                    <option key={value} value={value}>
                      {value === "break" ? "Taking a break" : value}
                    </option>
                  ))}
                </select>
              </label>
              <LanguageFields
                name="subject"
                label="Subject"
                value={content.education.subject}
              />
              <LanguageFields
                name="university"
                label="University"
                value={content.education.university}
              />
              <LanguageFields
                name="faculty"
                label="Faculty"
                value={content.education.faculty}
              />
              <LanguageFields
                name="level"
                label="Academic level"
                value={content.education.level}
              />
              <TextField
                name="year"
                label="Academic year"
                value={content.education.year}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <TextField
                  name="project"
                  label="Project name"
                  value={content.project.name}
                />
                <TextField
                  name="arabicName"
                  label="Arabic project name"
                  value={content.project.arabicName}
                  optional
                />
              </div>
              <LanguageFields
                name="projectStatus"
                label="Development status"
                value={content.project.status}
              />
              <TextField
                name="logo"
                label="Approved logo path"
                value={content.project.logo}
                optional
              />
              <TextField
                name="publicUrl"
                label="Approved public project URL"
                value={content.project.publicUrl}
                optional
              />
              {learning.map((item, index) => (
                <div key={index} className="grid gap-3 sm:grid-cols-2">
                  <TextField
                    name={"learning" + index + ".en"}
                    label={"Learning topic " + (index + 1) + " (EN)"}
                    value={item.en}
                    optional
                  />
                  <TextField
                    name={"learning" + index + ".fr"}
                    label={"Learning topic " + (index + 1) + " (FR)"}
                    value={item.fr}
                    optional
                  />
                </div>
              ))}
              {learning.length < 10 && (
                <button
                  type="button"
                  className="min-h-11 rounded border border-white/35 px-3"
                  onClick={() =>
                    setLearning((items) => [...items, { en: "", fr: "" }])
                  }
                >
                  Add a learning topic
                </button>
              )}
              <LanguageFields
                name="location"
                label="Location"
                value={content.location.label}
              />
              <TextField
                name="zone"
                label="IANA time zone"
                value={content.location.timeZone}
              />
              <label className="flex min-h-11 items-center gap-2">
                <input
                  type="checkbox"
                  name="flag"
                  defaultChecked={content.location.flag === "egypt"}
                />{" "}
                Show Egypt flag
              </label>
              <button
                type="submit"
                className="min-h-11 rounded bg-[#ff9a51] px-4 font-bold text-black disabled:opacity-50"
              >
                Save profile
              </button>
            </fieldset>
          </form>
        </>
      )}
    </section>
  );
}
