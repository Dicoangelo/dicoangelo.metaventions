import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import QrCardView from "../QrCardView";

vi.mock("next/image", () => ({
  default: ({ alt, src, className }: { alt: string; src: string; className?: string }) => (
    <img alt={alt} src={src} className={className} />
  ),
}));

vi.mock("@/components/ThemeProvider", () => ({
  useTheme: () => ({
    theme: "dark",
    toggleTheme: vi.fn(),
    isTransitioning: false,
  }),
}));

describe("QrCardView", () => {
  it("switches between Portfolio, Save Contact, and NeurIPS QR targets", () => {
    render(<QrCardView mode="page" />);

    expect(
      screen.getByRole("img", { name: /QR code for Portfolio: https:\/\/dicoangelo\.metaventionsai\.com/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Save Contact/i }));
    expect(
      screen.getByRole("img", { name: /QR code for Save Contact: https:\/\/dicoangelo\.metaventionsai\.com\/dico-angelo\.vcf/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /NeurIPS '26/i }));
    expect(
      screen.getByRole("img", { name: /QR code for NeurIPS '26: https:\/\/burstiness-research\.metaventionsai\.com/i })
    ).toBeInTheDocument();
  });

  it("copies email and links to vCard, Resume PDF, and Full Access", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(<QrCardView mode="page" />);
    expect(screen.getByRole("link", { name: /Save Contact/i })).toHaveAttribute("href", "/dico-angelo.vcf");
    expect(screen.getByRole("link", { name: /Resume PDF/i })).toHaveAttribute("href", "/Dico_Angelo_Resume.pdf");
    expect(screen.getByRole("link", { name: /Full Access/i })).toHaveAttribute("href", "/full");

    fireEvent.click(screen.getByRole("button", { name: /Copy Email/i }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("dicoangelo@metaventionsai.com"));
    expect(screen.getByText("Email Copied")).toBeInTheDocument();
  });
});
