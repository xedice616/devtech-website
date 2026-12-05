/**
 * Response shapes of the content API (docs/API.md → "Response fields"). Field names are the API's camelCase JSON;
 * enum fields are codes translated by the frontend (messages `enums.*`). Optional fields are `null` when absent.
 */

export type ContentLocale = "az" | "en";

export type TrackLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
export type PersonCategory = "TEAM" | "MENTOR" | "SPEAKER";
export type ProjectStatus = "IN_DEVELOPMENT" | "ACTIVE" | "COMPLETED";
export type StoryCategory = "ACTIVITY" | "MEMBER_STORY";
export type ActivityType = "WORKSHOP" | "HACKATHON" | "IDEATHON" | "EVENT" | "COLLABORATION";
export type PartnerTier = "STRATEGIC" | "PARTNER" | "SUPPORTER";

export interface Track {
  slug: string;
  locale: ContentLocale;
  title: string;
  shortDescription: string | null;
  description: string | null;
  skills: string[];
  level: TrackLevel;
  technologies: string[];
  iconKey: string | null;
}

export interface Person {
  slug: string;
  locale: ContentLocale;
  /** Single-valued by design (ARCHITECTURE §18, Phase 1 notes). */
  category: PersonCategory;
  fullName: string;
  roleTitle: string;
  organization: string | null;
  bio: string | null;
  photoUrl: string | null;
  linkedinUrl: string | null;
  githubUrl: string | null;
  websiteUrl: string | null;
}

export interface Project {
  slug: string;
  locale: ContentLocale;
  title: string;
  summary: string | null;
  description: string | null;
  status: ProjectStatus;
  techStack: string[];
  coverImageUrl: string | null;
  repoUrl: string | null;
  liveUrl: string | null;
  year: number | null;
}

export interface Story {
  slug: string;
  locale: ContentLocale;
  category: StoryCategory;
  title: string;
  summary: string | null;
  body: string | null;
  /** ISO date (yyyy-mm-dd); activities only. */
  occurredOn: string | null;
  coverImageUrl: string | null;
  externalUrl: string | null;
  activityType: ActivityType | null;
  location: string | null;
  subjectName: string | null;
  subjectRole: string | null;
  subjectPhotoUrl: string | null;
}

export interface Partner {
  slug: string;
  locale: ContentLocale;
  name: string;
  description: string | null;
  logoUrl: string | null;
  websiteUrl: string | null;
  tier: PartnerTier;
}

export interface Faq {
  slug: string;
  locale: ContentLocale;
  question: string;
  answer: string;
}

/** Result of one content request: a failed request affects only its own section (ARCHITECTURE §5). */
export type ApiResult<T> = { ok: true; data: T } | { ok: false };
