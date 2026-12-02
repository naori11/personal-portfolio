import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const FOOTER_LINKS = [
  {
    label: "GitHub",
    href: "https://github.com/naori11",
    external: true,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/juvan-emanuel-paulo/",
    external: true,
  },
  {
    label: "Email",
    href: "mailto:juvanpaulo1@gmail.com",
    external: false,
  },
] as const;

export function Footer() {
  return (
    <footer className="bg-background w-full">
      <Separator className="bg-border" />
      <div className="flex flex-col md:flex-row justify-between items-center px-4 sm:px-8 py-3 md:py-2 max-w-7xl mx-auto gap-1.5 md:gap-6">
        {/* Left: Branding */}
        <div className="text-xs sm:text-sm font-bold text-foreground font-heading text-center md:text-left">
          <span className="text-primary">JUVAN.TECH</span>{" "}
          <span className="text-muted-foreground font-normal">{"//"}</span>{" "}
          Cloud &amp; Infrastructure Engineer
        </div>

        {/* Center-Right: Social Links */}
        <nav
          aria-label="Footer links"
          className="flex flex-wrap justify-center items-center gap-2 sm:gap-6"
        >
          {FOOTER_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              {...(link.external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className={cn(
                buttonVariants({ variant: "link" }),
                "min-h-11 min-w-11 justify-center px-2 text-xs font-mono uppercase tracking-widest text-muted-foreground hover:text-primary",
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right: Copyright */}
        <div className="font-mono text-xs uppercase tracking-widest text-muted-foreground text-center md:text-right">
          © <span className="tabular-nums">2026</span> Juvan Paulo
        </div>
      </div>
    </footer>
  );
}
