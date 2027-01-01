import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

const navigation = [
  { label: "Examples", href: "/#examples" },
  { label: "About", href: "/#about" }
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="header-inner page-shell">
        <Link href="/" className="brand-lockup" aria-label="OmniMerse home">
          <BrandMark />
          <span>OmniMerse</span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link key={item.label} href={item.href}>{item.label}</Link>
          ))}
        </nav>
        <a
          className="header-github"
          href="https://github.com/yaotingwangofficial/immersive"
          target="_blank"
          rel="noreferrer"
        >
          GitHub <span aria-hidden="true">↗</span>
        </a>
        <details className="mobile-nav">
          <summary aria-label="Open navigation menu"><span /><span /></summary>
          <nav aria-label="Mobile navigation">
            {navigation.map((item) => (
              <Link key={item.label} href={item.href}>{item.label}</Link>
            ))}
            <a href="https://github.com/yaotingwangofficial/immersive" target="_blank" rel="noreferrer">GitHub ↗</a>
          </nav>
        </details>
      </div>
    </header>
  );
}
