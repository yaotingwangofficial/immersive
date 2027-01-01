import { paper, results } from "@/lib/resources";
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
            <Link href="/#examples">Examples</Link>
            <Link href="/#about">About OmniMerse</Link>
          </div>
          <div>
            <span className="footer-label">RESEARCH</span>
            <a href={paper}>Paper ↗</a>
            <a href={results}>Results ↗</a>
          </div>
          <div>
            <span className="footer-label">CONNECT</span>
            <a href="https://github.com/yaotingwangofficial/immersive" target="_blank" rel="noreferrer">GitHub ↗</a>
            <span>FudanCVL</span>
          </div>
        </div>
      </div>
      <div className="page-shell footer-bottom">
        <span>© {new Date().getFullYear()} OmniMerse</span>
        <span>FudanCVL · Research</span>
      </div>
    </footer>
  );
}
