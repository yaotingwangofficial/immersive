import type { Metadata } from "next";
import { ProjectPage } from "@/components/project-page";
import { projects } from "@/lib/projects";

export const metadata: Metadata = { title: "OmniMerse-Any" };

export default function OmniMerseAnyPage() {
  return <ProjectPage project={projects[2]} />;
}
