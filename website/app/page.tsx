import Link from "next/link";
import { ImmersiveHero } from "@/components/immersive-hero";
import { ProjectCard } from "@/components/project-card";
import { projects } from "@/lib/projects";

export default function HomePage() {
  return (
    <main>
      <ImmersiveHero />

      <section className="series-intro page-shell" id="about">
        <div className="section-label">01 <span /> THE SERIES</div>
        <div className="series-intro-content">
          <h2>Research at the intersection of <span>sound, vision, and space.</span></h2>
          <div className="series-intro-copy">
            <p>
              OmniMerse is a research series dedicated to immersive
              audiovisual generation. It connects a growing set of projects
              through a shared interest in multimodal creation and coherent
              sensory experiences.
            </p>
            <Link href="/projects" className="inline-link">
              Discover the projects <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="projects-section" id="projects">
        <div className="page-shell">
          <div className="section-heading">
            <div>
              <div className="section-label">02 <span /> RESEARCH PORTFOLIO</div>
              <h2>Explore our research</h2>
            </div>
            <Link href="/projects" className="inline-link desktop-link">
              All projects <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div className="project-grid">
            {projects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </div>
      </section>

      <section className="series-statement page-shell">
        <p className="statement-label">OMNIMERSE / FUDAN CVL</p>
        <h2>One research series.<br /><span>Many ways to experience a world.</span></h2>
        <Link href="/projects" className="button button-light">
          Explore the portfolio <span aria-hidden="true">↗</span>
        </Link>
      </section>
    </main>
  );
}
