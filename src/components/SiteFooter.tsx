import Link from "next/link";
import type { GlobalContent } from "@/lib/cms";
import ObfuscatedEmail from "./ObfuscatedEmail";
import s from "./SiteFooter.module.css";

export default function SiteFooter({
  site,
  nav,
  footerBlurb,
  footerLegal,
}: Pick<GlobalContent, "site" | "nav" | "footerBlurb" | "footerLegal">) {
  return (
    <footer className={s.footer}>
      <div className="wrap">
        <div className={s.top}>
          <div>
            <Link href="/" className={s.brand} aria-label={`${site.name} Marketing home`}>
              <img
                src="/images/debbie-moon-marketing.svg"
                alt=""
                width={1200}
                height={168}
              />
            </Link>
            <p className={s.blurb}>
              {footerBlurb}
            </p>
          </div>

          <div>
            <h2 className={s.colTitle}>Pages</h2>
            <ul className={s.list}>
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className={s.colTitle}>Connect</h2>
            <ul className={s.list}>
              <li>
                <a
                  href={site.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn
                </a>
              </li>
              <li>
                <ObfuscatedEmail contact={site} />
              </li>
              <li>
                <a href={site.resumePath} download>
                  Download résumé
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className={s.bottom}>
          <span>
            &copy; {new Date().getFullYear()} {site.name}. All rights reserved.
          </span>
          <span>
            {footerLegal}
          </span>
        </div>
      </div>
    </footer>
  );
}
