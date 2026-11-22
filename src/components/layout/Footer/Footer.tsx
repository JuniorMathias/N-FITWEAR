import { footerSections } from "./footer.constants";
import logo from "../../../assets/logo/logo-nfitwear.png";

export function Footer() {
  return (
    <footer className="w-full border-t py-16">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 md:grid-cols-4">
        {/* Marca */}
        <div className="space-y-6">
          <img
              src={logo}
              alt="N Fitwear"
              className="h-20 w-auto object-contain"
            />
        </div>

        {/* Seções */}
        {footerSections.map((section) => (
          <div
            key={section.title}
            className="space-y-4"
          >
            <h4 className="text-sm uppercase tracking-widest">
              {section.title}
            </h4>

            {section.links && (
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="transition-colors hover:text-primary"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}

            {section.socials && (
              <>
                <div className="flex gap-4">
                  {section.socials.map(
                    ({
                      icon: Icon,
                      href,
                      label,
                    }) => (
                      <a
                        key={label}
                        href={href}
                        aria-label={label}
                        className="text-xl transition-colors hover:text-primary"
                      >
                        <Icon />
                      </a>
                    )
                  )}
                </div>

                <p className="pt-8 text-xs uppercase text-neutral">
                  © 2026 N·FITWEAR. Todos os
                  direitos reservados.
                </p>
              </>
            )}
          </div>
        ))}
      </div>
    </footer>
  );
}