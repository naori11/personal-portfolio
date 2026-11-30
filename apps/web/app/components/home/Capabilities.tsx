import { cn } from "cn";
import { Separator } from "@/components/ui/separator";
import { capabilities } from "./home-content";

export function Capabilities() {
  return (
    <section
      aria-labelledby="capabilities-heading"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16"
    >
      <header className="max-w-3xl">
        <h2
          id="capabilities-heading"
          className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-foreground text-balance"
        >
          What I build and how it connects.
        </h2>
      </header>

      <Separator className="mt-10" />

      <div className="grid md:grid-cols-3">
        {capabilities.map((capability, index) => (
          <article
            key={capability.title}
            className={cn(
              "py-8 md:px-8 md:py-10",
              index > 0
                ? "border-t border-border md:border-l md:border-t-0"
                : "md:pl-0",
              index === capabilities.length - 1 && "md:pr-0",
            )}
          >
            <p className="font-mono text-xs tabular-nums text-muted-foreground">
              {capability.index}
            </p>
            <h3 className="mt-4 font-heading text-xl sm:text-2xl font-bold text-foreground">
              {capability.title}
            </h3>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-muted-foreground">
              {capability.description}
            </p>
            <p className="mt-5 border-l-2 border-primary/60 pl-4 text-sm leading-relaxed text-muted-foreground">
              {capability.evidence}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
