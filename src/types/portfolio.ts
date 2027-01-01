/* ==========================================================================
   Shared Portfolio Type Definitions
   Strict contracts separating centralized data/config from presentation.
   ========================================================================== */

export type SectionId = 'hero' | 'work' | 'experience' | 'skills' | 'beyond' | 'contact';

export type CursorState = 'default' | 'interactive' | 'project' | 'button';

export type ProjectStatus = 'live' | 'in-development' | 'demonstration';

export type PlaceholderVariant =
  | 'portrait'
  | 'project'
  | 'video'
  | 'brand'
  | 'media'
  | 'royal';

export interface ResponsiveImageAsset {
  avifSrcSet?: string;
  webpSrcSet?: string;
  fallbackSrc: string;
  alt: string;
  width: number;
  height: number;
  objectPosition?: string;
  objectFit?: 'cover' | 'contain';
}

export interface ProjectImageMedia {
  kind: 'image';
  id: string;
  caption?: string;
  asset: ResponsiveImageAsset | null;
  placeholderLabel: string;
  placeholderRatio: string;
}

export interface ProjectVideoMedia {
  kind: 'video';
  id: string;
  caption?: string;
  src: string | null;
  poster: ResponsiveImageAsset | null;
  placeholderLabel: string;
  placeholderRatio: string;
}

export type ProjectMediaItem = ProjectImageMedia | ProjectVideoMedia;

export interface ProjectLinks {
  live: string | null;
  demo: string | null;
  githubFrontend: string | null;
  githubBackend: string | null;
  chromeStore: string | null;
  external: string | null;
}

export interface ProjectSubProduct {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
}

export interface ProjectItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  status: ProjectStatus;
  statusLabel: string;
  shortDescription: string;
  fullDescription: string;
  /** Nullable until owner supplies detailed case-study copy. */
  problem: string | null;
  /** Nullable until owner supplies detailed case-study copy. */
  solution: string | null;
  highlights: readonly string[];
  technologies: readonly string[];
  thumbnail: ResponsiveImageAsset | null;
  media: readonly ProjectMediaItem[];
  subProducts?: readonly ProjectSubProduct[];
  links: ProjectLinks;
  featuredInTLC: boolean;
}

export interface ExperienceEntry {
  id: string;
  organization: string;
  role: string;
  duration: string;
  /** Must be supplied by owner before public launch; never fabricate. */
  dateRange: string | null;
  description: string | null;
  responsibilities: readonly string[];
}

export interface TheLastCommitInfo {
  name: string;
  role: string;
  statement: string;
  logo: ResponsiveImageAsset | null;
  productSlugs: readonly string[];
  /** Official organization URL when confirmed; null links to #work products showcase. */
  exploreUrl: string | null;
}

export interface SkillDiscipline {
  id: string;
  index: string;
  title: string;
  summary: string;
  technologies: readonly string[];
}

export type InterestBlock =
  | {
      kind: 'interest';
      id: string;
      label: string;
      note?: string;
      /** Locked decision #10: piano easter egg discovery lives on Pianist. */
      triggersPiano?: boolean;
    }
  | {
      kind: 'image';
      id: string;
      title: string;
      caption?: string;
      asset: ResponsiveImageAsset | null;
      placeholderRatio: string;
    }
  | {
      kind: 'audio';
      id: string;
      title: string;
      description?: string;
      src: string | null;
    }
  | {
      kind: 'video';
      id: string;
      title: string;
      caption?: string;
      src: string | null;
      poster: ResponsiveImageAsset | null;
    }
  | {
      kind: 'story';
      id: string;
      title: string;
      body: string;
      date?: string;
    }
  | {
      kind: 'creative-project';
      id: string;
      title: string;
      description: string;
      href: string | null;
    };

export interface NavItem {
  id: Exclude<SectionId, 'hero'>;
  label: string;
  href: `#${Exclude<SectionId, 'hero'>}`;
}

export interface SocialLink {
  id: 'email' | 'github' | 'linkedin' | 'instagram' | 'twitter';
  label: string;
  handle: string;
  href: string | null;
  external: boolean;
}

export interface SiteConfig {
  ownerName: string;
  displayNameLines: readonly [string, string];
  designation: string;
  designationLines: readonly [string, string];
  introLabel: string;
  organization: string;
  email: string;
  /** Disabled in UI until owner supplies a resume PDF path/URL. */
  resumeUrl: string | null;
  canonicalUrl: string | null;
  challengeNote: string;
  heroPortrait: ResponsiveImageAsset | null;
  seo: {
    title: string;
    description: string;
    ogImage: string | null;
  };
}

export interface ContactConfig {
  headline: string;
  formspreeEndpoint: string | null;
  fields: {
    name: { label: string; placeholder: string };
    email: { label: string; placeholder: string };
    message: { label: string; placeholder: string };
  };
  messages: {
    submitLabel: string;
    submittingLabel: string;
    success: string;
    error: string;
    unconfigured: string;
  };
  resumeLabel: string;
  resumeUnavailableHint: string;
}

export interface ThemeConfig {
  colors: {
    bgPrimary: string;
    bgSecondary: string;
    textPrimary: string;
    textMuted: string;
    borderMuted: string;
    royal: string;
    accent: string;
    accentInk: string;
    white: string;
  };
  fonts: {
    display: string;
    body: string;
  };
}
