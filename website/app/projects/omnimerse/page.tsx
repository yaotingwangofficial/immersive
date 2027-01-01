import type { Metadata } from "next";
import { ProjectPage } from "@/components/project-page";
import { projects } from "@/lib/projects";

export const metadata: Metadata = { title: "OmniMerse" };

export default function OmniMersePage() {
  return <ProjectPage project={projects[0]} />;
}
