import Link from "next/link";
import { ProjectArtwork } from "@/components/project-artwork";
import type { Project } from "@/lib/projects";

const sections = [
  {
    id: "overview",
    number: "01",
    title: "Overview",
    description: "Research motivation, problem setting, and key contributions."
  },
  {
    id: "dataset",
    number: "02",
    title: "Dataset",
    description: "Data sources, collection pipeline, curation, and benchmark design."
  },
  {
    id: "model",
    number: "03",
    title: "Model",
    description: "Model architecture, training setup, and implementation details."
  },
  {
    id: "results",
    number: "04",
    title: "Results",
    description: "Quantitative evaluation, qualitative results, and analysis."
  },
  {
    id: "resources",
    number: "05",
    title: "Resources",
    description: "Publications, code, datasets, and supplementary materials."
  }
];

export function ProjectPage({ project }: { project: Project }) {
  return (
    <main className="project-detail">
      <div className="page-shell">
        <div className="breadcrumbs">
          <Link href="/">Home</Link><span>/</span><Link href="/projects">Research</Link><span>/</span><span>{project.name}</span>
        </div>

        <section className="project-detail-heading">
          <div className="section-label">{project.index} <span /> {project.category.toUpperCase()}</div>
          <h1>{project.name}</h1>
          <p>{project.pageDescription}</p>
        </section>

        <div className="project-feature-visual">
          <ProjectArtwork slug={project.slug} index={project.index} variant="feature" />
        </div>

        <nav className="project-anchor-nav" aria-label="Project sections">
          {sections.map((section) => (
            <a key={section.id} href={`#${section.id}`}>{section.title}</a>
          ))}
        </nav>

        <section className="project-overview page-shell" id="overview">
          <div className="overview-label">ABOUT THIS PROJECT</div>
          <div>
            <h2>A closer look at<br /><span>{project.name}.</span></h2>
            <p>
              This page brings together the project overview, dataset,
              model design, experimental results, and research resources.
              Project-specific materials will be added as the work progresses.
            </p>
          </div>
        </section>

        <section className="project-sections page-shell" aria-label="Project details">
          {sections.slice(1).map((section) => (
            <section className="detail-section" id={section.id} key={section.id}>
              <span className="detail-number">{section.number}</span>
              <div className="detail-section-main">
                <h2>{section.title}</h2>
                <p>{section.description}</p>
              </div>
              <span className="detail-section-note">DETAILS TO FOLLOW</span>
            </section>
          ))}
        </section>
      </div>
    </main>
  );
}
