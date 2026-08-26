import "server-only";
import { createImageUrlBuilder } from "@sanity/image-url";
import { createClient, defineQuery } from "next-sanity";
import { aboutHero, letsTalk, selectedWork, story } from "@/content/about";
import {
  brandMeta,
  brandPieces,
} from "@/content/brand";
import {
  campaignMeta,
  campaignPieces,
  campaignSlides,
} from "@/content/campaign";
import {
  challenges,
  credibility,
  hero,
  homeQuote,
  partnership,
  proof,
  waysToWork,
} from "@/content/home";
import { cta, expertise, nav, site } from "@/content/site";
import {
  capabilities,
  engagementIntro,
  engagements,
  howItWorks,
  workCta,
  workHero,
  workQuote,
} from "@/content/workWithMe";
import { websiteMeta, websiteProjects } from "@/content/website";

/**
 * Public Sanity configuration only. Published content is public already once
 * this static site is deployed; write credentials must never be placed here.
 */
// These identifiers select public, published portfolio content; they are not
// credentials. Environment variables allow an alternate dataset when needed.
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "yfo9wxjy";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

const client =
  projectId && dataset
    ? createClient({
        projectId,
        dataset,
        apiVersion: "2026-08-25",
        useCdn: false,
        perspective: "published",
      })
    : null;

const imageBuilder = projectId && dataset ? createImageUrlBuilder({ projectId, dataset }) : null;
const SINGLE_DOCUMENT_QUERY = defineQuery("*[_type == $type][0]");

export const isCmsConfigured = Boolean(client);

async function documentOrFallback<T>(type: string, fallback: T): Promise<T> {
  if (!client) return fallback;

  try {
    const document = await client.fetch<T | null>(
      SINGLE_DOCUMENT_QUERY,
      { type },
      // This project is a static export. Cache the Sanity response at build
      // time; a Sanity publish webhook triggers the next deployment.
      { cache: "force-cache" },
    );
    return document ?? fallback;
  } catch (error) {
    // A static build should remain deployable during a temporary CMS outage.
    // The existing, versioned content is a safe fallback until the next build.
    console.error(`Unable to load ${type} from Sanity; using local fallback.`, error);
    return fallback;
  }
}

const globalsFallback = {
  site,
  nav,
  expertise,
  cta,
  footerBlurb:
    "Marketing leadership for B2B SaaS and AI platform companies. Fractional, full-time, or advisory.",
  footerLegal:
    "Campaign and website work shown belongs to the companies it was created for.",
};
const homeFallback = {
  hero,
  credibility,
  challenges,
  proof,
  partnership,
  waysToWork,
  homeQuote,
};
const aboutFallback = {
  aboutHero,
  story,
  selectedWork,
  letsTalk,
  campaign: { meta: campaignMeta, slides: campaignSlides },
  brand: { meta: brandMeta, pieces: brandPieces },
  website: { meta: websiteMeta, projects: websiteProjects },
};
const workWithMeFallback = {
  workHero,
  engagementIntro,
  engagements,
  capabilities,
  howItWorks,
  workQuote,
  workCta,
};

export type GlobalContent = typeof globalsFallback;
export type AboutContent = typeof aboutFallback;

export async function getGlobals(): Promise<GlobalContent> {
  const content: any = await documentOrFallback<any>("siteSettings", globalsFallback);
  if (content.site) return content;

  // The Studio presents identity fields at the top level, while components use
  // a nested object. This adapter deliberately keeps the UI model independent
  // of the rendering model.
  return {
    site: {
      name: content.name,
      role: content.role,
      jobTitle: content.jobTitle,
      url: content.url,
      tagline: content.tagline,
      metaDescription: content.seo?.description,
      linkedin: content.linkedin,
      linkedinRecommendations: content.linkedinRecommendations,
      emailUser: content.emailUser,
      emailDomain: content.emailDomain,
      resumePath: content.resumePath,
      alumniOf: content.alumniOf,
    },
    nav: content.nav,
    expertise: content.expertise,
    cta: content.cta,
    footerBlurb: content.footerBlurb,
    footerLegal: content.footerLegal,
  } as GlobalContent;
}

export async function getHomeContent() {
  const content: any = await documentOrFallback<any>("homePage", homeFallback);
  return {
    ...content,
    credibility: {
      ...content.credibility,
      companies: content.credibility.companies.map((company: any) => {
        const defaults = homeFallback.credibility.companies.find(
          (fallbackCompany) => fallbackCompany.name === company.name,
        );
        return { ...defaults, ...company, src: company.src || imageUrl(company.image) };
      }),
    },
  } as typeof homeFallback;
}

type CmsImage = { asset?: { _ref?: string } } | undefined;

function imageUrl(value: unknown) {
  if (typeof value === "string") return value;
  const ref = (value as CmsImage)?.asset?._ref;
  if (!ref || !imageBuilder) return "";
  return imageBuilder.image(value as { asset: { _ref: string } }).url();
}

/** Maps Studio image assets into the string URLs consumed by the static UI. */
function normaliseAboutMedia(content: any): AboutContent {
  const image = (value: any) => value?.src || imageUrl(value?.image) || value?.image || "";
  return {
    ...content,
    selectedWork: {
      ...content.selectedWork,
      items: content.selectedWork.items.map((item: any) => ({
        ...item,
        images: item.images.map((itemImage: any) => ({ ...itemImage, src: image(itemImage) })),
      })),
    },
    campaign: {
      ...content.campaign,
      slides: content.campaign.slides.map((slide: any) => ({ ...slide, image: image(slide) })),
    },
    brand: {
      ...content.brand,
      pieces: content.brand.pieces.map((piece: any) => {
        const defaults = brandPieces.find((fallbackPiece) => fallbackPiece.slug === piece.slug);
        return { ...defaults, ...piece, image: image(piece) };
      }),
    },
    website: {
      ...content.website,
      projects: content.website.projects.map((project: any) => {
        const defaults = websiteProjects.find(
          (fallbackProject) => fallbackProject.slug === project.slug,
        );
        return {
          ...defaults,
          ...project,
          images: project.images.map((projectImage: any, index: number) => ({
            ...defaults?.images[index],
            ...projectImage,
            src: image(projectImage),
          })),
        };
      }),
    },
  };
}

export async function getAboutContent() {
  const content = await documentOrFallback("aboutPage", aboutFallback);
  return normaliseAboutMedia(content);
}

export function getWorkWithMeContent() {
  return documentOrFallback("workWithMePage", workWithMeFallback);
}
