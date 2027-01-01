export type Project = {
  slug: string;
  href: string;
  name: string;
  index: string;
  category: string;
  cardDescription: string;
  pageDescription: string;
};

export const projects: Project[] = [
  {
    slug: "omnimerse",
    href: "/projects/omnimerse",
    name: "OmniMerse",
    index: "01",
    category: "Core project",
    cardDescription: "The central project in the OmniMerse research series.",
    pageDescription: "The main project page within the OmniMerse research series. Project-specific research content will be added in a later pass."
  },
  {
    slug: "eye",
    href: "/projects/eye",
    name: "OmniMerse-Eye",
    index: "02",
    category: "Research direction",
    cardDescription: "A related research direction in the OmniMerse series.",
    pageDescription: "A dedicated page for this research direction. Project-specific research content will be added in a later pass."
  },
  {
    slug: "any",
    href: "/projects/any",
    name: "OmniMerse-Any",
    index: "03",
    category: "Research direction",
    cardDescription: "A related research direction in the OmniMerse series.",
    pageDescription: "A dedicated page for this research direction. Project-specific research content will be added in a later pass."
  }
];
