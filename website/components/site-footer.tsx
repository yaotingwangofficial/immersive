import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="page-shell footer-main">
        <div className="footer-brand">
          <Link href="/" className="brand-lockup">
            <BrandMark />
            <span>OmniMerse</span>
          </Link>
          <p>Researching immersive<br />audiovisual generation.</p>
        </div>
        <div className="footer-links">
          <div>
            <span className="footer-label">EXPLORE</span>
            <Link href="/">Home</Link>
            <Link href="/projects">Research projects</Link>
            <Link href="/#about">About the series</Link>
          </div>
          <div>
            <span className="footer-label">PROJECTS</span>
            <Link href="/projects/omnimerse">OmniMerse</Link>
            <Link href="/projects/eye">OmniMerse-Eye</Link>
            <Link href="/projects/any">OmniMerse-Any</Link>
          </div>
          <div>
            <span className="footer-label">CONNECT</span>
            <a href="https://github.com/yaotingwangofficial/immersive" target="_blank" rel="noreferrer">GitHub ↗</a>
            <span>FudanCVL</span>
          </div>
        </div>
      </div>
      <div className="page-shell footer-bottom">
        <span>© {new Date().getFullYear()} OmniMerse Research Series</span>
        <span>FudanCVL · Research</span>
      </div>
    </footer>
  );
}
