"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  GithubLogoIcon,
  LinkedinLogoIcon,
  ListIcon,
  MoonIcon,
  SunIcon,
  XIcon,
} from "@phosphor-icons/react";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { navContainer, navItem } from "../lib/motion";
import { useScrollSpy } from "../lib/use-scroll-spy";
import { useTheme } from "./ThemeProvider";

const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "projects", label: "Projects" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
] as const;

const SECTION_IDS = NAV_ITEMS.map((item) => item.id);

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { activeSection, scrollToSection } = useScrollSpy(SECTION_IDS);

  const isActive = (id: string) => activeSection === id;
  const themeLabel =
    theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  const handleNavClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    id: string,
    closeMobile = false,
  ) => {
    event.preventDefault();
    scrollToSection(id);
    if (closeMobile) {
      setMobileMenuOpen(false);
    }
  };

  return (
    <motion.header
      className="fixed top-0 inset-x-0 z-50 border-b border-border bg-background/95 shadow-none supports-[backdrop-filter]:bg-background/85 supports-[backdrop-filter]:backdrop-blur-md"
      initial="hidden"
      animate="visible"
      variants={navContainer}
    >
      <div className="flex h-16 items-center justify-between px-4 sm:px-8 max-w-7xl mx-auto">
        {/* Branding - Left */}
        <motion.div variants={navItem}>
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, "home")}
            className="inline-flex min-h-11 items-center text-lg sm:text-xl font-black tracking-tighter text-primary uppercase font-heading focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            JUVAN.TECH
          </a>
        </motion.div>

        {/* Navigation Links - Desktop */}
        <NavigationMenu
          className="hidden md:flex"
          aria-label="Primary navigation"
        >
          <NavigationMenuList className="gap-6 font-heading font-bold tracking-tight">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.id);
              return (
                <NavigationMenuItem key={item.id}>
                  <NavigationMenuLink
                    href={`#${item.id}`}
                    active={active}
                    aria-current={active ? "page" : undefined}
                    onClick={(e) => handleNavClick(e, item.id)}
                    className={cn(
                      "relative inline-flex min-h-11 items-center px-2 text-sm font-heading font-bold transition-colors rounded-none bg-transparent hover:bg-transparent focus:bg-transparent data-active:bg-transparent data-active:hover:bg-transparent data-active:focus:bg-transparent",
                      active
                        ? "text-primary"
                        : "text-muted-foreground hover:text-primary",
                    )}
                  >
                    {item.label}
                    {active && (
                      <motion.span
                        aria-hidden="true"
                        className="absolute bottom-1.5 left-2 right-2 h-0.5 bg-primary"
                        layoutId="navbar-indicator"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                      />
                    )}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              );
            })}
          </NavigationMenuList>
        </NavigationMenu>

        {/* Right Side - Theme Toggle, Socials, Mobile Menu */}
        <div className="flex items-center gap-1 sm:gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={toggleTheme}
                    aria-label={themeLabel}
                    className="min-h-11 min-w-11 text-primary hover:bg-muted/50 hover:text-primary"
                  />
                }
              >
                {theme === "dark" ? (
                  <SunIcon className="size-5" aria-hidden="true" />
                ) : (
                  <MoonIcon className="size-5" aria-hidden="true" />
                )}
              </TooltipTrigger>
              <TooltipContent>{themeLabel}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger
                render={
                  <a
                    href="https://github.com/naori11"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub profile"
                    className={cn(
                      buttonVariants({ variant: "ghost", size: "icon" }),
                      "min-h-11 min-w-11 text-primary hover:bg-muted/50 hover:text-primary",
                    )}
                  />
                }
              >
                <GithubLogoIcon className="size-5" aria-hidden="true" />
              </TooltipTrigger>
              <TooltipContent>GitHub profile</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger
                render={
                  <a
                    href="https://www.linkedin.com/in/juvan-emanuel-paulo/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn profile"
                    className={cn(
                      buttonVariants({ variant: "ghost", size: "icon" }),
                      "min-h-11 min-w-11 text-primary hover:bg-muted/50 hover:text-primary",
                    )}
                  />
                }
              >
                <LinkedinLogoIcon className="size-5" aria-hidden="true" />
              </TooltipTrigger>
              <TooltipContent>LinkedIn profile</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {/* Mobile Menu Drawer */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden min-h-11 min-w-11 text-primary hover:bg-muted/50 hover:text-primary"
                  aria-label="Toggle navigation menu"
                  aria-expanded={mobileMenuOpen}
                />
              }
            >
              <ListIcon className="size-5" aria-hidden="true" />
            </SheetTrigger>
            <SheetContent
              side="right"
              showCloseButton={false}
              className="border-l border-border bg-background shadow-none"
            >
              <SheetHeader className="flex-row items-center justify-between border-b border-border px-4 py-3">
                <SheetTitle className="font-heading text-sm font-bold uppercase tracking-wider text-foreground">
                  Navigation
                </SheetTitle>
                <SheetClose
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      className="min-h-11 min-w-11 text-primary hover:bg-muted/50 hover:text-primary"
                      aria-label="Close navigation menu"
                    />
                  }
                >
                  <XIcon className="size-5" aria-hidden="true" />
                </SheetClose>
              </SheetHeader>
              <nav
                aria-label="Mobile navigation"
                className="flex flex-col gap-1 p-4"
              >
                {NAV_ITEMS.map((item) => {
                  const active = isActive(item.id);
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      aria-current={active ? "page" : undefined}
                      onClick={(e) => handleNavClick(e, item.id, true)}
                      className={cn(
                        buttonVariants({ variant: "ghost" }),
                        "w-full justify-start min-h-11 text-sm font-heading font-bold",
                        active
                          ? "bg-muted text-primary"
                          : "text-muted-foreground hover:bg-muted/50 hover:text-primary",
                      )}
                    >
                      {item.label}
                    </a>
                  );
                })}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </motion.header>
  );
}
