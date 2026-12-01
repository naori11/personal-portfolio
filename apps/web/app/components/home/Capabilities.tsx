import { cn } from "cn";
import { Separator } from "@/components/ui/separator";
import { RevealOnScroll } from "../../../components/motion/RevealOnScroll";
import { capabilities } from "./home-content";

export function Capabilities() {
  return (
    <section
      aria-labelledby="capabilities-heading"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-20"
    >
      <RevealOnScroll>
        <header className="max-w-3xl">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-tertiary">
            Capabilities
          </p>
          <h2
            id="capabilities-heading"
            className="font-heading text-4xl sm:text-5xl font-black tracking-tight text-foreground text-balance"
          >
            What I build and how it connects.
          </h2>
        </header>
      </RevealOnScroll>

      <Separator className="mt-10" />

      <div className="grid md:grid-cols-3">
        {capabilities.map((capability, index) => (
          <RevealOnScroll key={capability.title} delay={index * 0.06}>
            <article
              className={cn(
                "h-full py-8 md:px-8 md:py-10",
                index > 0
                  ? "border-t border-border md:border-l md:border-t-0"
                  : "md:pl-0",
                index === capabilities.length - 1 && "md:pr-0",
              )}
            >
              <p className="font-mono text-xs tabular-nums text-tertiary">
                {capability.index}
              </p>
              <h3 className="mt-5 font-heading text-2xl font-bold text-foreground">
                {capability.title}
              </h3>
              <p className="mt-4 text-sm sm:text-base leading-7 text-muted-foreground">
                {capability.description}
              </p>
              <p className="mt-6 border-l-2 border-primary/50 pl-4 text-sm leading-6 text-muted-foreground">
                {capability.evidence}
              </p>
            </article>
          </RevealOnScroll>
        ))}
      </div>
    </section>
  );
}
