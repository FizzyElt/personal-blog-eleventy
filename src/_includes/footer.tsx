import type { TemplateData } from "../../types/templates.ts";

export default function Footer({ site }: Pick<TemplateData, "site">) {
    const year = new Date().getFullYear();

    return (
        <footer className="site-footer">
            <p className="footer-meta">
                <span className="footer-name">
                    © {year} {site.name}
                </span>
                {" · "}
                <a href={site.license.url} rel="license">
                    {site.license.name}
                </a>
            </p>
            {site.footerLinks.length > 0 && (
                <ul className="footer-links" aria-label="個人連結">
                    {site.footerLinks.map((link) => (
                        <li key={link.url}>
                            <a href={link.url} rel="me">
                                {link.label}
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </footer>
    );
}
