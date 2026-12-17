import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import LandingHome from "../LandingHome";

const replaceMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: replaceMock,
    push: vi.fn(),
  }),
}));

vi.mock("next/image", () => ({
  default: ({
    alt,
    src,
    className,
  }: {
    alt: string;
    src: string;
    className?: string;
  }) => <img alt={alt} src={src} className={className} />,
}));

vi.mock("@/components/ThemeProvider", () => ({
  useTheme: () => ({
    theme: "dark",
    toggleTheme: vi.fn(),
    isTransitioning: false,
  }),
  ThemeToggle: () => <button type="button" aria-label="Switch to light mode" />,
}));

describe("LandingHome", () => {
  beforeEach(() => {
    replaceMock.mockReset();
    window.history.replaceState(null, "", "/");
  });

  it("renders the concise 1-2 page overview with links into Full Access Mode", () => {
    const { container } = render(<LandingHome />);

    expect(screen.getByRole("heading", { level: 1, name: /Dico Angelo/i })).toBeInTheDocument();
    expect(screen.getAllByText(/EZRA \(Adecco Group\)/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/\$800M\+/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/NeurIPS 2026 · LP4FM Poster/i)).toBeInTheDocument();

    const fullAccessLinks = screen
      .getAllByRole("link", { name: /Full Access/i })
      .map((el) => el.getAttribute("href"));
    expect(fullAccessLinks.length).toBeGreaterThanOrEqual(2);
    expect(fullAccessLinks.some((href) => href === "/full")).toBe(true);

    // Ensure no em dashes slip into visible copy
    expect(container.textContent).not.toContain("—");
  });

  it("redirects legacy Full Access hash fragments to /full", () => {
    window.history.replaceState(null, "", "/#ask");
    render(<LandingHome />);
    expect(replaceMock).toHaveBeenCalledWith("/full#ask");
  });

  it("keeps landing page hashes like #contact on the root page", () => {
    window.history.replaceState(null, "", "/#contact");
    render(<LandingHome />);
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it("copies primary contact email to clipboard with confirmation", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    render(<LandingHome />);
    fireEvent.click(screen.getByRole("button", { name: /Copy email address/i }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("dicoangelo@metaventionsai.com"));
    expect(screen.getByText("Copied")).toBeInTheDocument();
  });

  it("opens and closes the field photo lightbox and exposes the vCard contact download", () => {
    render(<LandingHome />);

    const vcardLink = screen.getByRole("link", { name: /Save Contact/i });
    expect(vcardLink).toHaveAttribute("href", "/dico-angelo.vcf");

    fireEvent.click(screen.getByRole("button", { name: /Inspect photo: Catalyst Summit/i }));
    expect(screen.getByRole("dialog", { name: /Catalyst Summit/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Close photo preview/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^QR Card$/i }));
    expect(screen.getByRole("dialog", { name: /Dico Angelo QR Card/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Close QR card/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders the obsidian aura portrait video over the still poster with a motion toggle and live HQ/Horizon links", () => {
    const { container } = render(<LandingHome />);

    const portraitImg = screen.getByAltText(/Dico Angelo, Revenue Technology Manager at EZRA/i);
    expect(portraitImg).toHaveAttribute("src", "/media/dico-obsidian-poster.webp");

    const video = container.querySelector("video");
    expect(video).not.toBeNull();
    expect(video).toHaveAttribute("src", "/media/dico-obsidian-loop.mp4");
    expect(video).toHaveAttribute("poster", "/media/dico-obsidian-poster.webp");
    expect(container.innerHTML).not.toContain("dico-neon");

    const toggle = screen.getByRole("button", { name: /Pause portrait aura loop/i });
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(toggle);
    expect(screen.getByRole("button", { name: /Play portrait aura loop/i })).toHaveAttribute("aria-pressed", "false");

    expect(screen.getByRole("link", { name: /^HQ$/i })).toHaveAttribute("href", "https://hq.metaventionsai.com/");
    expect(screen.getByRole("link", { name: /^Horizon$/i })).toHaveAttribute("href", "https://horizon.metaventionsai.com/");
  });
});
