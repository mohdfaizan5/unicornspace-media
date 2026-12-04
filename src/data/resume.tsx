import { Icons } from "@/components/icons";
import {
  Captions,
  BookOpen,
  Clapperboard,
  HomeIcon,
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
  navbar: [
    { href: "/", icon: HomeIcon, label: "Home" },
    { href: "/blog", icon: BookOpen, label: "Education" },
  ],
  contact: {
    email: "media.unicornspace@gmail.com",
    tel: "+91 79 7545 4296",
    social: {
      email: {
        name: "Email",
        url: "mailto:media.unicornspace@gmail.com",
        icon: Icons.email,
        navbar: true,
      },
      phone: {
        name: "Phone",
        url: "tel:+917975454296",
        icon: Icons.phone,
        navbar: true,
      },
    },
  },
  showreel: [
    {
      title: "Product Story — Script to Screen",
      client: "Verseodin",
      href: "https://verseodin.com",
      dates: "May 2026",
      tags: ["Brand film", "Founder-led", "Short-form"],
      src: "https://res.cloudinary.com/izj4khik/video/upload/q_auto/v1784401400/verseodin_script-2_video_p4qsqw.mp4",
      poster:
        "https://res.cloudinary.com/izj4khik/video/upload/so_1,q_auto/v1784401400/verseodin_script-2_video_p4qsqw.jpg",
      description:
        "A concise brand video built to make the offer easier to understand and faster to share.",
    },
    {
      title: "X Flow Integration",
      client: "Verseodin",
      href: "https://verseodin.com",
      dates: "May 2026",
      tags: ["Feature explainer", "Product story"],
      src: "https://res.cloudinary.com/izj4khik/video/upload/q_auto/v1784401358/revision_for_x_flow_integration_zmwy1a.mp4",
      poster:
        "https://res.cloudinary.com/izj4khik/video/upload/so_1,q_auto/v1784401358/revision_for_x_flow_integration_zmwy1a.jpg",
      description:
        "A cleanly paced product explainer cut for prospect review and social distribution.",
    },
    {
      title: "MagicBlock Partnership",
      client: "StableCorp",
      href: "https://mystablecorp.com",
      dates: "May 2026",
      tags: ["Announcement", "Social cut"],
      src: "https://res.cloudinary.com/izj4khik/video/upload/q_auto/v1784401355/StableCorp_-_magicblock-1_waeoag.mp4",
      poster:
        "https://res.cloudinary.com/izj4khik/video/upload/so_1,q_auto/v1784401355/StableCorp_-_magicblock-1_waeoag.jpg",
      description:
        "A compact partnership announcement shaped for fast review and repurposing.",
    },
    {
      title: "Berlin — Day One",
      client: "StableCorp",
      href: "https://mystablecorp.com",
      dates: "May 2026",
      tags: ["Event recap", "Travel edit"],
      src: "https://res.cloudinary.com/izj4khik/video/upload/q_auto/v1784401444/berlin_trip_day_1_stablecorpwfp-reedited_kinbes.mp4",
      poster:
        "https://res.cloudinary.com/izj4khik/video/upload/so_1,q_auto/v1784401444/berlin_trip_day_1_stablecorpwfp-reedited_kinbes.jpg",
      description:
        "An on-the-ground event recap, re-edited for crisp pacing and mobile-first viewing.",
    },
    // {
    //   title: "Berlin — Day One",
    //   client: "StableCorp",
    //   href: "https://mystablecorp.com",
    //   dates: "May 2026",
    //   tags: ["Event recap", "Travel edit"],
    //   src: "https://res.cloudinary.com/izj4khik/video/upload/q_auto/v1784401444/berlin_trip_day_1_stablecorpwfp-reedited_kinbes.mp4",
    //   poster:
    //     "https://res.cloudinary.com/izj4khik/video/upload/so_1,q_auto/v1784401444/berlin_trip_day_1_stablecorpwfp-reedited_kinbes.jpg",
    //   description:
    //     "An on-the-ground event recap, re-edited for crisp pacing and mobile-first viewing.",
    // },
    {
      title: "Promo Video ",
      client: "StableCorp",
      href: "https://mystablecorp.com",
      dates: "Aug 2026",
      tags: ["Promo", "Motion graphics"],
      src: "https://res.cloudinary.com/izj4khik/video/upload/v1786691895/stable_Corp_promo_ad_-2_final_2_f7cfbl.mp4",
      poster:
        "https://res.cloudinary.com/izj4khik/video/upload/so_1,q_auto/v1784401444/berlin_trip_day_1_stablecorpwfp-reedited_kinbes.jpg",
      description:
        "A short, punchy promo video built to highlight the brand's value proposition and key features.",
    },
  ],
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
      title: "MyStableCorp.com",
      href: "https://mystablecorp.com",
      dates: "2025 - 2026",
      active: true,
      description:
        "Digital product and creative support for a client-facing operations experience.",
      technologies: ["App support", "Web assets", "Client delivery"],
      links: [],
      image: "/mystablecorp.png",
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
