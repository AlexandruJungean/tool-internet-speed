import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteHeader } from "@/components/SiteHeader";

describe("SiteHeader", () => {
  it("shows the tool name and a suite link", () => {
    const { container } = render(<SiteHeader />);
    expect(container.textContent).toContain("Internet Speed Test");
    expect(container.textContent).toContain("Other tools");
    expect(container.textContent).not.toContain("Privacy");
    expect(container.textContent).not.toContain("Terms");

    const logo = container.querySelector('a[href="https://alexjungean.com"]');
    expect(logo).not.toBeNull();
    expect(logo?.getAttribute("target")).toBe("_blank");
    expect(logo?.getAttribute("rel")).toBe("noopener noreferrer");

    const home = container.querySelector('a[href="/"]');
    expect(home?.textContent).toBe("Internet Speed Test");

    const tools = container.querySelector('a[href="https://alexjungean.com/tools"]');
    expect(tools?.textContent).toBe("Other tools");
    expect(tools?.getAttribute("target")).toBeNull();
  });
});
