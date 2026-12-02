import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ContactSection } from "./ContactSection";

function fillForm({
  name = "Jane Rivera",
  email = "jane@company.com",
  subject = "Cloud / Infrastructure Inquiry",
  message = "Interested in discussing cloud infrastructure work.",
} = {}) {
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: name } });
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: email },
  });
  fireEvent.change(screen.getByLabelText("Subject"), {
    target: { value: subject },
  });
  fireEvent.change(screen.getByLabelText("Message"), {
    target: { value: message },
  });
}

describe("ContactSection", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("renders accessible section heading, status badge, and direct contact links", () => {
    const { container } = render(<ContactSection />);

    expect(container.querySelector("h1")).toBeNull();
    expect(
      screen.getByRole("heading", { level: 2, name: /get in touch/i }),
    ).toHaveClass("md:text-7xl");
    expect(
      screen.getByText(/Want to talk cloud infrastructure/i),
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("Cloud / Infrastructure Inquiry"),
    ).toBeInTheDocument();
    const statusText = screen.getByText("Status: Available");
    expect(statusText).toBeInTheDocument();
    expect(statusText.closest('[data-slot="badge"]')).toHaveClass(
      "rounded-full",
      "text-tertiary",
    );

    const emailLink = screen.getByRole("link", {
      name: "juvanpaulo1@gmail.com",
    });
    expect(emailLink).toHaveAttribute("href", "mailto:juvanpaulo1@gmail.com");

    expect(
      screen.getByText("Caloocan City, Metro Manila, PH"),
    ).toBeInTheDocument();

    const githubLink = screen.getByRole("link", { name: /github/i });
    expect(githubLink).toHaveAttribute("href", "https://github.com/naori11");
    expect(githubLink).toHaveAttribute("target", "_blank");
    expect(githubLink).toHaveAttribute("rel", "noopener noreferrer");

    const linkedinLink = screen.getByRole("link", { name: /linkedin/i });
    expect(linkedinLink).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/juvan-emanuel-paulo/",
    );
    expect(linkedinLink).toHaveAttribute("target", "_blank");
    expect(linkedinLink).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("exposes properly bound labels, autocomplete attributes, and live feedback region", () => {
    const { container } = render(<ContactSection />);

    const nameInput = screen.getByLabelText("Name");
    const emailInput = screen.getByLabelText("Email");
    const subjectInput = screen.getByLabelText("Subject");
    const messageTextarea = screen.getByLabelText("Message");

    expect(nameInput).toHaveAttribute("id", "contact-name");
    expect(nameInput).toHaveAttribute("name", "name");
    expect(nameInput).toHaveAttribute("autocomplete", "name");
    expect(nameInput).toBeRequired();

    expect(emailInput).toHaveAttribute("id", "contact-email");
    expect(emailInput).toHaveAttribute("name", "email");
    expect(emailInput).toHaveAttribute("type", "email");
    expect(emailInput).toHaveAttribute("autocomplete", "email");
    expect(emailInput).toHaveAttribute("spellcheck", "false");
    expect(emailInput).toBeRequired();

    expect(subjectInput).toHaveAttribute("id", "contact-subject");
    expect(subjectInput).toHaveAttribute("name", "subject");
    expect(subjectInput).toBeRequired();

    expect(messageTextarea).toHaveAttribute("id", "contact-message");
    expect(messageTextarea).toHaveAttribute("name", "message");
    expect(messageTextarea).toBeRequired();

    for (const control of [
      nameInput,
      emailInput,
      subjectInput,
      messageTextarea,
    ]) {
      expect(control).toHaveClass("bg-background", "dark:bg-input/30");
    }

    expect(container.querySelector('[aria-live="polite"]')).toBeInTheDocument();
  });

  it("preserves user input and renders an alert inside aria-live on HTTP 500 error", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: vi.fn().mockResolvedValue({ error: "Mail server unavailable" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const { container } = render(<ContactSection />);

    await user.type(screen.getByLabelText("Name"), "Jane Rivera");
    await user.type(screen.getByLabelText("Email"), "jane@company.com");
    await user.type(
      screen.getByLabelText("Subject"),
      "Cloud / Infrastructure Inquiry",
    );
    await user.type(
      screen.getByLabelText("Message"),
      "Looking to discuss an infrastructure engineer collaboration.",
    );

    await user.click(screen.getByRole("button", { name: /send message/i }));

    const liveRegion = container.querySelector('[aria-live="polite"]');
    expect(liveRegion).not.toBeNull();

    await waitFor(() => {
      const alert = within(liveRegion as HTMLElement).getByRole("alert");
      expect(alert).toHaveTextContent("Delivery failed");
      expect(alert).toHaveTextContent("Mail server unavailable");
    });

    expect(screen.getByLabelText("Name")).toHaveValue("Jane Rivera");
    expect(screen.getByLabelText("Email")).toHaveValue("jane@company.com");
    expect(screen.getByLabelText("Subject")).toHaveValue(
      "Cloud / Infrastructure Inquiry",
    );
    expect(screen.getByLabelText("Message")).toHaveValue(
      "Looking to discuss an infrastructure engineer collaboration.",
    );
    expect(screen.getByLabelText("Name")).toBeEnabled();
    expect(screen.getByLabelText("Email")).toBeEnabled();
    expect(screen.getByLabelText("Subject")).toBeEnabled();
    expect(screen.getByLabelText("Message")).toBeEnabled();
  });

  it("handles non-JSON error responses without wiping form input", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 502,
      json: vi.fn().mockRejectedValue(new SyntaxError("Unexpected token")),
    });
    vi.stubGlobal("fetch", fetchMock);

    const { container } = render(<ContactSection />);
    fillForm();

    fireEvent.submit(
      screen.getByRole("button", { name: /send message/i }).closest("form")!,
    );

    const liveRegion = container.querySelector('[aria-live="polite"]');
    expect(liveRegion).not.toBeNull();

    await waitFor(() => {
      const alert = within(liveRegion as HTMLElement).getByRole("alert");
      expect(alert).toHaveTextContent("Delivery failed");
      expect(alert).toHaveTextContent("Failed to send message");
    });

    expect(screen.getByLabelText("Name")).toHaveValue("Jane Rivera");
    expect(screen.getByLabelText("Message")).toHaveValue(
      "Interested in discussing cloud infrastructure work.",
    );
  });

  it("submits payload, shows success alert, resets form, and clears timeout on unmount", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: vi.fn().mockResolvedValue({ ok: true }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const { container, unmount } = render(<ContactSection />);
    fillForm();

    vi.useFakeTimers();

    await act(async () => {
      fireEvent.submit(
        screen.getByRole("button", { name: /send message/i }).closest("form")!,
      );
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(fetchMock).toHaveBeenCalledWith("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Jane Rivera",
        email: "jane@company.com",
        subject: "Cloud / Infrastructure Inquiry",
        message: "Interested in discussing cloud infrastructure work.",
      }),
    });

    const liveRegion = container.querySelector('[aria-live="polite"]');
    expect(liveRegion).not.toBeNull();
    const alert = within(liveRegion as HTMLElement).getByRole("alert");
    expect(alert).toHaveTextContent("Message transmitted");
    expect(alert).toHaveTextContent("Message transmitted successfully.");

    expect(screen.getByLabelText("Name")).toHaveValue("");
    expect(screen.getByLabelText("Email")).toHaveValue("");
    expect(screen.getByLabelText("Subject")).toHaveValue("");
    expect(screen.getByLabelText("Message")).toHaveValue("");

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(
      within(liveRegion as HTMLElement).queryByRole("alert"),
    ).not.toBeInTheDocument();

    unmount();
  });

  it("disables controls only while submission is pending", async () => {
    let resolveFetch: (value: unknown) => void = () => {};
    const fetchPromise = new Promise((resolve) => {
      resolveFetch = resolve;
    });
    vi.stubGlobal("fetch", vi.fn().mockReturnValue(fetchPromise));

    render(<ContactSection />);
    fillForm();

    fireEvent.submit(
      screen.getByRole("button", { name: /send message/i }).closest("form")!,
    );

    await waitFor(() => {
      const submitButton = screen.getByRole("button", { name: /sending/i });
      expect(submitButton).toBeDisabled();
      expect(submitButton).toHaveAccessibleName("Sending…");
    });
    expect(screen.getByLabelText("Name")).toBeDisabled();
    expect(screen.getByLabelText("Email")).toBeDisabled();
    expect(screen.getByLabelText("Subject")).toBeDisabled();
    expect(screen.getByLabelText("Message")).toBeDisabled();

    await act(async () => {
      resolveFetch({
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue({ ok: true }),
      });
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /send message/i }),
      ).toBeEnabled();
    });
    expect(screen.getByLabelText("Name")).toBeEnabled();
  });

  it("handles network rejection without clearing inputs and cleans up pending timer on unmount", async () => {
    const clearTimeoutSpy = vi.spyOn(window, "clearTimeout");
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("Network down"))
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue({ ok: true }),
      });
    vi.stubGlobal("fetch", fetchMock);

    const { container, unmount } = render(<ContactSection />);
    fillForm();

    fireEvent.submit(
      screen.getByRole("button", { name: /send message/i }).closest("form")!,
    );

    const liveRegion = container.querySelector('[aria-live="polite"]');
    await waitFor(() => {
      const alert = within(liveRegion as HTMLElement).getByRole("alert");
      expect(alert).toHaveTextContent("Delivery failed");
      expect(alert).toHaveTextContent("Network error. Please try again.");
    });

    expect(screen.getByLabelText("Name")).toHaveValue("Jane Rivera");
    expect(screen.getByLabelText("Email")).toHaveValue("jane@company.com");

    fireEvent.submit(
      screen.getByRole("button", { name: /send message/i }).closest("form")!,
    );

    await waitFor(() => {
      const alert = within(liveRegion as HTMLElement).getByRole("alert");
      expect(alert).toHaveTextContent("Message transmitted");
    });

    unmount();
    expect(clearTimeoutSpy).toHaveBeenCalled();
  });
});
