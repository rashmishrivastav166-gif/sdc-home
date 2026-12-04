import {
  Award,
  Camera,
  Clapperboard,
  Globe,
  LayoutTemplate,
  Palette,
  Presentation,
  Share2,
  Shapes,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { CategoryDef } from "./types";

/**
 * The 10 fixed internship task categories.
 * These are definitions only — no fake design data lives here.
 */
export const CATEGORIES: CategoryDef[] = [
  {
    id: "brand-kit",
    title: "Brand Kit",
    shortTitle: "Brand Kit",
    description:
      "Organize the complete SDC branding package — logos, colors, typography and visual identity elements.",
    icon: Palette,
    color: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
    subcategories: [
      "SDC Logo Variations",
      "Color Palette",
      "Typography Guide",
      "Icon Set",
      "Background Patterns",
      "Decorative Elements",
      "Watermarks",
      "Presentation Theme",
    ],
  },
  {
    id: "canva-template-library",
    title: "Canva Template Library",
    shortTitle: "Templates",
    description:
      "Reusable Canva templates for department activities — posters, notices, campaigns and achievement posts.",
    icon: LayoutTemplate,
    color: { bg: "bg-violet-50", text: "text-violet-700", border: "border-violet-200" },
    subcategories: [
      "Workshop Posters",
      "Internship Posters",
      "Placement Drive Posters",
      "Alumni Session Posters",
      "Webinar Posters",
      "Faculty Development Programs",
      "Coding Competition Posters",
      "Hackathon Posters",
      "Technical Fest Posters",
      "Achievement Posts",
      "Student Spotlight",
      "Congratulations Posts",
      "Notice Templates",
      "Admission Campaigns",
    ],
    target: 50,
  },
  {
    id: "social-media-kit",
    title: "Social Media Kit",
    shortTitle: "Social Media",
    description:
      "Platform-ready graphics for Instagram, LinkedIn, Facebook, YouTube and WhatsApp communication.",
    icon: Share2,
    color: { bg: "bg-sky-50", text: "text-sky-700", border: "border-sky-200" },
    subcategories: [
      "Instagram Posts",
      "LinkedIn Posts",
      "Facebook Posts",
      "Stories",
      "Reels Covers",
      "YouTube Thumbnails",
      "WhatsApp Status",
    ],
  },
  {
    id: "video-template-library",
    title: "Video Template Library",
    shortTitle: "Video",
    description:
      "Promotional and announcement video templates for events, placements and department highlights.",
    icon: Clapperboard,
    color: { bg: "bg-rose-50", text: "text-rose-700", border: "border-rose-200" },
    subcategories: [
      "Event Promo",
      "Workshop Promo",
      "Internship Announcement",
      "Placement Announcement",
      "Student Achievement",
      "Department Highlights",
      "Monthly Recap",
      "Faculty Introduction",
    ],
  },
  {
    id: "motion-graphics-pack",
    title: "Motion Graphics Pack",
    shortTitle: "Motion Graphics",
    description:
      "Animated intro, outro, logo reveal and title assets that give SDC videos a consistent identity.",
    icon: Sparkles,
    color: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
    subcategories: [
      "Intro",
      "Outro",
      "Logo Reveal",
      "Loading Screen",
      "Transition",
      "Lower Third",
      "Name Animation",
      "Title Animation",
    ],
  },
  {
    id: "certificate-system",
    title: "Certificate System",
    shortTitle: "Certificates",
    description:
      "Certificate templates for workshops, internships, winners, volunteers, mentors and resource persons.",
    icon: Award,
    color: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
    subcategories: [
      "Workshop Certificates",
      "Internship Certificates",
      "Appreciation Certificates",
      "Winners Certificates",
      "Volunteers Certificates",
      "Organizers Certificates",
      "Mentors Certificates",
      "Resource Persons Certificates",
    ],
  },
  {
    id: "presentation-kit",
    title: "Presentation Kit",
    shortTitle: "Presentations",
    description:
      "Cover slides, dividers, infographics and data slides for polished department presentations.",
    icon: Presentation,
    color: { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200" },
    subcategories: [
      "PPT Cover Slides",
      "Section Dividers",
      "Thank You Slides",
      "Timeline Graphics",
      "Process Graphics",
      "Infographic Slides",
      "Statistics Slides",
    ],
  },
  {
    id: "department-resource-icons",
    title: "Department Resource Icons",
    shortTitle: "Resource Icons",
    description:
      "Icon sets for AI, ML, Data Science, Programming and every SDC activity domain.",
    icon: Shapes,
    color: { bg: "bg-teal-50", text: "text-teal-700", border: "border-teal-200" },
    subcategories: [
      "AI",
      "ML",
      "Data Science",
      "Programming",
      "Research",
      "Placement",
      "Internship",
      "Workshop",
      "Event",
      "Alumni",
      "Faculty",
      "Students",
    ],
  },
  {
    id: "sdc-website-media",
    title: "SDC Website Media",
    shortTitle: "Website Media",
    description:
      "Banners, feature icons, illustrations and badges built for the SDC department website.",
    icon: Globe,
    color: { bg: "bg-cyan-50", text: "text-cyan-700", border: "border-cyan-200" },
    subcategories: [
      "Hero Banners",
      "Feature Icons",
      "Team Graphics",
      "Empty State Images",
      "Loading Animations",
      "Dashboard Illustrations",
      "Achievement Badges",
    ],
  },
  {
    id: "event-documentation-kit",
    title: "Event Documentation Kit",
    shortTitle: "Event Docs",
    description:
      "Covers, report layouts, highlight graphics and gallery frames for event documentation.",
    icon: Camera,
    color: { bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-200" },
    subcategories: [
      "Event Cover Image",
      "Event Report Cover",
      "Event Summary Graphics",
      "Event Highlights",
      "Gallery Layout",
      "Photo Frames",
      "Appreciation Posts",
    ],
  },
];

export const CATEGORY_MAP: Record<string, CategoryDef> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
);

export function getCategory(categoryId: string): CategoryDef {
  return (
    CATEGORY_MAP[categoryId] ?? {
      id: categoryId,
      title: "Unknown Category",
      shortTitle: "Unknown",
      description: "",
      icon: Shapes,
      color: { bg: "bg-slate-100", text: "text-slate-600", border: "border-slate-200" },
      subcategories: [],
    }
  );
}

export const TOTAL_CATEGORIES = CATEGORIES.length;
