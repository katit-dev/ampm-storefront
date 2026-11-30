import { Link } from "react-router-dom";
import BrandLogo from "@/components/BrandLogo";
import CmsLink from "@/components/CmsLink";
import { CONTACT } from "@/config/contact";
import { PATHS } from "@/config/paths";
import { ampmFooterGroups } from "@/data/ampm-footer";
import { useCmsContent } from "@/hooks/data/useCmsContent";

export default function SiteFooter() {
  const { data, isLocal } = useCmsContent("home");
  const badge = data?.content.footer;
  const cmsGroups = data?.content.footerGroups?.filter(group => group.links.length > 0) ?? [];
  const groups = isLocal ? ampmFooterGroups : cmsGroups;
  return (
    <footer className="site-footer">
      <div className="container-wide ampm-footer">
        <div className="ampm-footer__brand">
          <Link to={PATHS.HOME} aria-label="AMPM Skincare - Trang chủ">
            <BrandLogo src={data?.content.header?.logoUrl || undefined} alt={data?.content.header?.logoAlt || "AMPM Skincare"} />
          </Link>
          <p>Chăm sóc làn da, từ sáng đến tối.</p>
          {(CONTACT.phone || CONTACT.email || CONTACT.address) && (
            <address className="ampm-footer__contact" aria-label="Thông tin liên hệ AMPM">
              {CONTACT.phone && <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>}
              {CONTACT.email && <a href={CONTACT.emailHref}>{CONTACT.email}</a>}
              {CONTACT.address && <p>{CONTACT.address}</p>}
            </address>
          )}
          {badge?.isActive && badge.imageUrl && (
            <div className="site-footer__ministry-badge">
              {badge.linkUrl ? (
                <CmsLink to={badge.linkUrl} openInNewTab={badge.openInNewTab}>
                  <img src={badge.imageUrl} alt={badge.imageAlt || ""} loading="lazy" />
                </CmsLink>
              ) : (
                <img src={badge.imageUrl} alt={badge.imageAlt || ""} loading="lazy" />
              )}
            </div>
          )}
        </div>
        {groups.map(group => (
          <nav key={group.id} aria-labelledby={"ampm-footer-" + group.id}>
            <h2 id={"ampm-footer-" + group.id}>{group.title}</h2>
            <ul>
              {group.links.map(link => (
                <li key={link.id}>
                  <CmsLink to={link.linkUrl} openInNewTab={link.openInNewTab}>{link.label}</CmsLink>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="container-wide site-footer__bottom">
        <span>© {new Date().getFullYear()} AMPM Skincare</span>
        <span>AM + PM · Chăm sóc da mỗi ngày</span>
      </div>
    </footer>
  );
}
