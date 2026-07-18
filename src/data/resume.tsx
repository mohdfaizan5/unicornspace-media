import { Icons } from "@/components/icons";
import {
  Captions,
  Clapperboard,
  HomeIcon,
  Instagram,
  Megaphone,
  Palette,
  Sparkles,
  Video,
} from "lucide-react";

export const DATA = {
  name: "Unicorn Space Media",
  initials: "USM",
  url: "https://unicornspace.media/",
  location: "Bangalore, India",
  locationLink: "https://www.google.com/maps/place/bangalore",
  description:
    "A Bangalore-based creative media team producing sharp videos, social edits, and product stories for startups, founders, and growing brands.",
  summary:
    "Unicorn Space Media helps teams turn launches, offers, and raw footage into clear, polished content people can actually watch. We work from Bangalore with clients across markets, shaping short-form videos, product walkthroughs, social creatives, and campaign assets that feel quick, useful, and brand-aware.",
  avatarUrl: "/unicronSpace.png",
  skills: [
    { name: "Short-form video", icon: Video },
    { name: "Product storytelling", icon: Sparkles },
    { name: "Social media edits", icon: Clapperboard },
    { name: "Motion captions", icon: Captions },
    { name: "Campaign creative", icon: Megaphone },
    { name: "Visual direction", icon: Palette },
  ],
  navbar: [{ href: "/", icon: HomeIcon, label: "Home" }],
  contact: {
    email: "likithanagaraj2004@gmail.com",
    tel: "",
    social: {
      Instagram: {
        name: "Instagram",
        url: "https://www.instagram.com/colehillcapital",
        icon: Instagram,
        navbar: true,
      },
      email: {
        name: "Email",
        url: "mailto:likithanagaraj2004@gmail.com",
        icon: Icons.email,
        navbar: true,
      },
    },
  },
  work: [
    {
      company: "Verseodin.com",
      href: "https://verseodin.com",
      badges: [],
      location: "Remote",
      title: "Video editing and launch creatives",
      logoUrl: "/unicronSpace.png",
      start: "May 2026",
      end: "Present",
      description:
        "Produced customer-facing video assets for recent product and brand communication.",
    },
    {
      company: "MyStableCorp.com",
      href: "https://mystablecorp.com",
      badges: [],
      location: "Remote",
      title: "Social video production",
      logoUrl: "/unicronSpace.png",
      start: "May 2026",
      end: "Present",
      description:
        "Created a set of short, polished edits designed for fast review and social distribution.",
    },
    {
      company: "SAT Groups",
      href: "",
      badges: [],
      location: "Remote",
      title: "Web and app creative support",
      logoUrl: "/satgroups.png",
      start: "2025",
      end: "2026",
      description:
        "Supported SAT Groups with web/app presentation work and sharper digital communication.",
    },
    {
      company: "Unlock PI",
      href: "",
      badges: [],
      location: "Remote",
      title: "Product experience and launch assets",
      logoUrl: "/unlockpi.png",
      start: "Dec 2024",
      end: "Sep 2025",
      description:
        "Helped package the Unlock PI experience for a fresher-focused job platform.",
    },
  ],
  education: [],
  projects: [
    {
      title: "Verseodin.com - Brand Edit 01",
      href: "https://verseodin.com",
      dates: "Delivered May 2026",
      active: true,
      description:
        "A concise brand video built to make the offer easier to understand and faster to share.",
      technologies: ["Brand video", "Social edit", "Launch creative"],
      links: [
        {
          type: "Drive",
          href: "https://drive.google.com/file/d/1ECNOJtVuhOKbuztdTdNTg3KCjMrdyXgd/view",
          icon: <Icons.googleDrive className="size-3" />,
        },
      ],
      image: "",
      video:
        "https://drive.google.com/file/d/1ECNOJtVuhOKbuztdTdNTg3KCjMrdyXgd/view",
    },
    {
      title: "Verseodin.com - Brand Edit 02",
      href: "https://verseodin.com",
      dates: "Delivered May 2026",
      active: true,
      description:
        "A second delivery cut with a cleaner pace for product explanation and prospect review.",
      technologies: ["Product story", "Video edit", "Founder-led content"],
      links: [
        {
          type: "Drive",
          href: "https://drive.google.com/file/d/1URcnq8iMxxdp2hiiBv3rv5VMhlLIyg-D/view",
          icon: <Icons.googleDrive className="size-3" />,
        },
      ],
      image: "",
      video:
        "https://drive.google.com/file/d/1URcnq8iMxxdp2hiiBv3rv5VMhlLIyg-D/view",
    },
    {
      title: "MyStableCorp.com - Social Edit 01",
      href: "https://mystablecorp.com",
      dates: "Delivered May 2026",
      active: true,
      description:
        "A compact social video prepared for client review, distribution, and repurposing.",
      technologies: ["Social creative", "Short-form video", "Captions"],
      links: [
        {
          type: "Drive",
          href: "https://drive.google.com/file/d/1BFN5STThdIAf6Adh9DPIf2kejddEKYKn/view",
          icon: <Icons.googleDrive className="size-3" />,
        },
      ],
      image: "",
      video:
        "https://drive.google.com/file/d/1BFN5STThdIAf6Adh9DPIf2kejddEKYKn/view",
    },
    {
      title: "MyStableCorp.com - Social Edit 02",
      href: "https://mystablecorp.com",
      dates: "Delivered May 2026",
      active: true,
      description:
        "A second cut focused on clear sequencing, crisp pacing, and mobile-friendly viewing.",
      technologies: ["Video edit", "Mobile-first", "Campaign asset"],
      links: [
        {
          type: "Drive",
          href: "https://drive.google.com/file/d/1elSs9fG6f4vwGtJGNSai0R0Eo5qFq0By/view",
          icon: <Icons.googleDrive className="size-3" />,
        },
      ],
      image: "",
      video:
        "https://drive.google.com/file/d/1elSs9fG6f4vwGtJGNSai0R0Eo5qFq0By/view",
    },
    {
      title: "MyStableCorp.com - Social Edit 03",
      href: "https://mystablecorp.com",
      dates: "Delivered May 2026",
      active: true,
      description:
        "A polished third sample from the same delivery batch, shaped for quick stakeholder approval.",
      technologies: ["Creative delivery", "Social media", "Review-ready"],
      links: [
        {
          type: "Drive",
          href: "https://drive.google.com/file/d/1xIPnXmKOebLTlmPEXT4W2EVvcSWQxH7G/view",
          icon: <Icons.googleDrive className="size-3" />,
        },
      ],
      image: "",
      video:
        "https://drive.google.com/file/d/1xIPnXmKOebLTlmPEXT4W2EVvcSWQxH7G/view",
    },
    {
      title: "Cole Hill Capital",
      href: "https://www.instagram.com/colehillcapital",
      dates: "Ongoing",
      active: true,
      description:
        "Social presence and content reference for finance-focused brand communication.",
      technologies: ["Instagram", "Brand presence", "Finance content"],
      links: [
        {
          type: "Instagram",
          href: "https://www.instagram.com/colehillcapital",
          icon: <Instagram className="size-3" />,
        },
      ],
      image: "/unicronSpace.png",
      video: "",
    },
    {
      title: "SAT Groups",
      href: "",
      dates: "2025 - 2026",
      active: false,
      description:
        "Digital product and creative support for a client-facing operations experience.",
      technologies: ["App support", "Web assets", "Client delivery"],
      links: [],
      image: "/satgroups.png",
      video: "",
    },
    {
      title: "Unlock PI",
      href: "",
      dates: "Dec 2024 - Sep 2025",
      active: false,
      description:
        "Product experience and presentation work for a platform helping freshers find jobs.",
      technologies: ["Product design", "Launch assets", "UX support"],
      links: [],
      image: "/unlockpi.png",
      video: "",
    },
  ],
  hackathons: [] as Array<{
    title: string;
    dates: string;
    location?: string;
    description?: string;
    image?: string;
    links?: Array<{
      title: string;
      icon: React.ReactNode;
      href: string;
    }>;
  }>,
} as const;
