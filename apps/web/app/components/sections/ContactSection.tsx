"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowSquareOutIcon,
  AtIcon,
  CheckCircleIcon,
  MapPinIcon,
  PaperPlaneTiltIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { cn } from "cn";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { RevealOnScroll } from "../../../components/motion/RevealOnScroll";

export function ContactSection() {
  const [submitState, setSubmitState] = useState<"idle" | "success" | "error">(
    "idle",
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [pending, setPending] = useState(false);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;

    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }

    setPending(true);
    setSubmitState("idle");
    setErrorMessage("");

    const formData = new FormData(form);
    const data = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      subject: String(formData.get("subject") ?? ""),
      message: String(formData.get("message") ?? ""),
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok || result.error) {
        setSubmitState("error");
        setErrorMessage(result.error || "Failed to send message");
      } else {
        setSubmitState("success");
        form.reset();
        resetTimerRef.current = window.setTimeout(() => {
          setSubmitState("idle");
          resetTimerRef.current = null;
        }, 3000);
      }
    } catch {
      setSubmitState("error");
      setErrorMessage("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-20 mx-auto max-w-7xl min-h-[calc(100dvh-8.8125rem)] px-4 pt-12 pb-16 sm:px-8 sm:pt-20 sm:pb-20"
    >
      <RevealOnScroll>
        <header className="mb-8 max-w-2xl">
          <Badge
            variant="outline"
            className="mb-3 h-auto rounded-full border-border bg-card px-3 py-1 font-mono text-xs uppercase tracking-wider text-tertiary"
          >
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-tertiary"
            />
            Status: Available
          </Badge>
          <h2
            id="contact-heading"
            className="font-heading text-3xl sm:text-5xl md:text-7xl font-bold tracking-tighter text-foreground text-balance"
          >
            Get in <span className="text-primary">Touch</span>
          </h2>
          <p className="mt-3 text-base sm:text-lg text-muted-foreground">
            Want to talk cloud infrastructure, collaborate on a project, or just
            talk tech? Send me a message.
          </p>
        </header>
      </RevealOnScroll>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Contact Form Card */}
        <RevealOnScroll className="lg:col-span-7">
          <Card className="min-w-0 rounded-lg border border-border bg-card ring-0 shadow-none [--card-spacing:--spacing(6)]">
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                <FieldGroup className="gap-4">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <Field>
                      <FieldLabel
                        htmlFor="contact-name"
                        className="font-mono text-xs uppercase tracking-wider text-muted-foreground"
                      >
                        Name
                      </FieldLabel>
                      <Input
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        placeholder="John Doe"
                        required
                        disabled={pending}
                        className="min-h-11 h-11 rounded-md border-input bg-background text-sm md:text-sm placeholder:text-muted-foreground focus-visible:ring-ring dark:bg-input/30"
                      />
                    </Field>

                    <Field>
                      <FieldLabel
                        htmlFor="contact-email"
                        className="font-mono text-xs uppercase tracking-wider text-muted-foreground"
                      >
                        Email
                      </FieldLabel>
                      <Input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        spellCheck={false}
                        placeholder="name@company.com"
                        required
                        disabled={pending}
                        className="min-h-11 h-11 rounded-md border-input bg-background text-sm md:text-sm placeholder:text-muted-foreground focus-visible:ring-ring dark:bg-input/30"
                      />
                    </Field>
                  </div>

                  <Field>
                    <FieldLabel
                      htmlFor="contact-subject"
                      className="font-mono text-xs uppercase tracking-wider text-muted-foreground"
                    >
                      Subject
                    </FieldLabel>
                    <Input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      placeholder="Cloud / Infrastructure Inquiry"
                      required
                      disabled={pending}
                      className="min-h-11 h-11 rounded-md border-input bg-background text-sm md:text-sm placeholder:text-muted-foreground focus-visible:ring-ring dark:bg-input/30"
                    />
                  </Field>

                  <Field>
                    <FieldLabel
                      htmlFor="contact-message"
                      className="font-mono text-xs uppercase tracking-wider text-muted-foreground"
                    >
                      Message
                    </FieldLabel>
                    <Textarea
                      id="contact-message"
                      name="message"
                      rows={3}
                      placeholder="Share project scope, infrastructure topics, or collaboration details…"
                      required
                      disabled={pending}
                      className="min-h-24 rounded-md border-input bg-background text-sm md:text-sm resize-y placeholder:text-muted-foreground focus-visible:ring-ring dark:bg-input/30"
                    />
                  </Field>
                </FieldGroup>

                <div>
                  <Button
                    type="submit"
                    size="lg"
                    disabled={pending}
                    className="min-h-11 bg-primary text-primary-foreground hover:bg-primary-hover px-6 text-sm font-semibold"
                  >
                    {pending ? (
                      <>
                        <Spinner
                          className="size-4"
                          aria-hidden="true"
                          role={undefined}
                          aria-label={undefined}
                        />
                        Sending…
                      </>
                    ) : (
                      <>
                        Send Message
                        <PaperPlaneTiltIcon aria-hidden="true" />
                      </>
                    )}
                  </Button>
                </div>

                <div aria-live="polite">
                  {submitState === "success" && (
                    <Alert className="rounded-md border-tertiary/50 bg-card text-foreground">
                      <CheckCircleIcon
                        aria-hidden="true"
                        className="text-tertiary"
                      />
                      <AlertTitle>Message transmitted</AlertTitle>
                      <AlertDescription>
                        Message transmitted successfully.
                      </AlertDescription>
                    </Alert>
                  )}

                  {submitState === "error" && (
                    <Alert variant="destructive" className="rounded-md">
                      <WarningCircleIcon aria-hidden="true" />
                      <AlertTitle>Delivery failed</AlertTitle>
                      <AlertDescription>{errorMessage}</AlertDescription>
                    </Alert>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </RevealOnScroll>

        {/* Direct Contact Details Card */}
        <RevealOnScroll delay={0.08} className="lg:col-span-5">
          <Card className="min-w-0 rounded-lg border border-border bg-card ring-0 shadow-none [--card-spacing:--spacing(6)]">
            <CardContent className="space-y-6">
              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-primary">
                    <AtIcon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                      E-mail
                    </p>
                    <a
                      href="mailto:juvanpaulo1@gmail.com"
                      className="min-h-11 inline-flex items-center font-heading text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring break-all"
                    >
                      juvanpaulo1@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-primary">
                    <MapPinIcon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                      Location
                    </p>
                    <p className="mt-1 font-heading text-sm font-medium text-foreground">
                      Caloocan City, Metro Manila, PH
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="flex flex-col gap-2">
                <a
                  href="https://github.com/naori11"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "ghost" }),
                    "w-full justify-between min-h-11 rounded-md px-3 text-sm font-heading text-foreground hover:text-primary",
                  )}
                >
                  <span>GitHub</span>
                  <ArrowSquareOutIcon
                    className="size-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                </a>
                <a
                  href="https://www.linkedin.com/in/juvan-emanuel-paulo/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "ghost" }),
                    "w-full justify-between min-h-11 rounded-md px-3 text-sm font-heading text-foreground hover:text-primary",
                  )}
                >
                  <span>LinkedIn</span>
                  <ArrowSquareOutIcon
                    className="size-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </CardContent>
          </Card>
        </RevealOnScroll>
      </div>
    </section>
  );
}
