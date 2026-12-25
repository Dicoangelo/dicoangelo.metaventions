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
    vi.restoreAllMocks();
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));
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
    expect(await screen.findByText("Copied")).toBeInTheDocument();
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

  it("renders ecosystem navbar links, mobile drawer, and flagship open-source research showcase with static fallback", () => {
    const { container } = render(<LandingHome />);

    // Ecosystem navbar links + ORCID identity
    const hrefs = Array.from(container.querySelectorAll("header a")).map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("https://www.metaventionsai.com");
    expect(hrefs).toContain("https://horizon.metaventionsai.com/");
    expect(hrefs).toContain("https://hq.metaventionsai.com/");
    expect(hrefs).toContain("https://index.metaventionsai.com/");
    expect(hrefs).toContain("https://github.com/Dicoangelo");
    expect(hrefs).toContain("https://orcid.org/0009-0001-6291-7311");

    // Mobile drawer opens and closes
    const menuBtn = screen.getByRole("button", { name: /Open navigation menu/i });
    fireEvent.click(menuBtn);
    expect(screen.getByRole("button", { name: /Close navigation menu/i })).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(screen.getByRole("button", { name: /Close navigation menu/i }));

    // SeamForge v0.4.0 flagship metrics + 5 CLI auditors
    expect(screen.getByText("SeamForge v0.4.0")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Release v0\.4\.0/i })).toHaveAttribute(
      "href",
      "https://github.com/Dicoangelo/seamforge/releases/tag/v0.4.0"
    );
    expect(screen.getByText("73+25")).toBeInTheDocument();
    expect(screen.getByText("1.35M")).toBeInTheDocument();
    expect(screen.getByText("46")).toBeInTheDocument();
    for (const cmd of ["audit-lean", "audit-stim", "wrap-ccx", "wrap-openfoam", "audit-abaqus"]) {
      expect(screen.getByText(cmd)).toBeInTheDocument();
    }

    // PinForge v1.6.0 flagship release + specs
    expect(screen.getByText("PinForge v1.6.0")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Release v1\.6\.0/i })).toHaveAttribute(
      "href",
      "https://github.com/Dicoangelo/pinforge/releases/tag/v1.6.0"
    );
    expect(screen.getAllByText(/SEAMFORGE_V03_OPT/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/d_Z=d_X=6\/10\/11/).length).toBeGreaterThanOrEqual(1);

    // Convergence Horizon (13 dispatches + static fallback) & Harness Index v0.4.0
    expect(screen.getByText("The Convergence Horizon")).toBeInTheDocument();
    expect(screen.getByText(/Cached readership/i)).toBeInTheDocument();
    expect(screen.getByText("Harness Index v0.4.0")).toBeInTheDocument();
    expect(screen.getByText("81 / 436")).toBeInTheDocument();
    expect(screen.getByText("17 MCP")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open Harness Index/i })).toHaveAttribute(
      "href",
      "https://index.metaventionsai.com/"
    );

    // Zero em dashes or en dashes in rendered copy
    expect(container.textContent).not.toContain("\u2014");
    expect(container.textContent).not.toContain("\u2013");
  });

  it("hydrates live Horizon readership counts when the views API succeeds", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ok: true,
        total_views: 128,
        article_views: 94,
        counts: {
          "2026-12-25-seamforge-v03-closing-formal-physical-seam": 42,
        },
      }),
    } as Response);

    render(<LandingHome />);

    expect(await screen.findByText(/Live readership/i)).toBeInTheDocument();
    expect(screen.getByText("128")).toBeInTheDocument();
    expect(screen.getByText("94")).toBeInTheDocument();
    expect(screen.getByText("42 reads")).toBeInTheDocument();
  });
});
