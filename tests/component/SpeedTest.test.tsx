import { fireEvent, render as rtlRender, screen, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { SpeedTest } from "@/components/SpeedTest";
import { MeasurementError } from "@/lib/measurement-error";
import { runSpeedTest, type SpeedProgress, type SpeedTestResult } from "@/lib/run-speed-test";

/** Renders, then types the operator key so Start is enabled (tool is internal-only). */
function render(ui: ReactElement, options: { skipKey?: boolean } = {}) {
  const result = rtlRender(ui);
  if (!options.skipKey) {
    fireEvent.change(screen.getByLabelText("Access key (private tool)"), {
      target: { value: "operator-key-for-tests" },
    });
  }
  return result;
}

const sample = (mbps: number, colo: string): SpeedTestResult => ({
  downloadMbps: mbps,
  uploadMbps: 20,
  bytes: 12_500_000,
  uploadBytes: 1_048_576,
  elapsedSeconds: 1,
  uploadElapsedSeconds: 0.4,
  latencyMs: 12,
  jitterMs: 2,
  colo,
  regionLabel: `Cloudflare edge ${colo}`,
  testsRemainingToday: 4,
});

describe("SpeedTest", () => {
  it("keeps Start disabled until an access key is entered, without browser storage", () => {
    const runTest = vi.fn();
    render(<SpeedTest measurementBaseUrl="https://speed-measure.example" runTest={runTest} />, { skipKey: true });
    const start = screen.getByRole("button", { name: "Start" });
    expect(start).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Access key (private tool)"), { target: { value: "abc" } });
    expect(start).toBeEnabled();
    expect(window.localStorage.length).toBe(0);
  });

  it("sends the typed access key and clears it when the host says private", async () => {
    const runTest = vi.fn().mockRejectedValue(
      new MeasurementError("private", "This tool is private. Enter a valid access key to run a test."),
    ) as unknown as typeof runSpeedTest;
    render(<SpeedTest measurementBaseUrl="https://speed-measure.example" runTest={runTest} />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    await waitFor(() => {
      expect(screen.getByTestId("speed-test-error")).toHaveTextContent("This tool is private.");
    });
    expect(vi.mocked(runTest).mock.calls[0]?.[1]?.operatorKey).toBe("operator-key-for-tests");
    expect((screen.getByLabelText("Access key (private tool)") as HTMLInputElement).value).toBe("");
  });

  it("activates Start with Enter when focused and replaces the previous result", async () => {
    const runTest = vi
      .fn()
      .mockResolvedValueOnce(sample(100, "IAD"))
      .mockResolvedValueOnce(sample(10, "ORD"));

    render(<SpeedTest measurementBaseUrl="https://speed-measure.example" runTest={runTest} />);
    const start = screen.getByRole("button", { name: "Start" });
    start.focus();
    expect(start).toHaveFocus();
    fireEvent.keyDown(start, { key: "Enter", code: "Enter" });
    fireEvent.click(start);

    await waitFor(() => {
      expect(screen.getByText("100.0")).toBeInTheDocument();
    });
    expect(screen.getByText("20.0")).toBeInTheDocument();
    expect(screen.getByText(/for example IAD/)).toBeInTheDocument();
    expect(screen.getByTestId("tests-remaining")).toHaveTextContent(
      "4 tests remaining today. A retry in the same minute may need to wait.",
    );
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText(/jitter 2 ms/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    await waitFor(() => {
      expect(screen.getByText("10.0")).toBeInTheDocument();
    });
    expect(screen.queryByText("100.0")).not.toBeInTheDocument();
    expect(screen.getByText(/for example ORD/)).toBeInTheDocument();
    expect(runTest).toHaveBeenCalledTimes(2);
  });

  it("shows an actionable daily cap message", async () => {
    const runTest = vi.fn().mockRejectedValue(new MeasurementError("rate-limited-daily", "Daily limit reached. Try again tomorrow."));
    render(<SpeedTest measurementBaseUrl="https://speed-measure.example" runTest={runTest} />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    await waitFor(() => {
      expect(screen.getByTestId("speed-test-error")).toHaveTextContent(
        "Daily limit reached. Try again tomorrow.",
      );
    });
    expect(screen.getByTestId("tests-remaining")).toHaveTextContent("No tests remaining today.");
  });

  it("shows a timeout error", async () => {
    const runTest = vi.fn().mockRejectedValue(new MeasurementError("timeout", "The download timed out."));
    render(<SpeedTest measurementBaseUrl="https://speed-measure.example" runTest={runTest} />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    await waitFor(() => {
      expect(screen.getByTestId("speed-test-error")).toHaveTextContent(
        "The test timed out. Check your connection and try Start again.",
      );
    });
  });

  it("shows a blocked-host error", async () => {
    const runTest = vi.fn().mockRejectedValue(new MeasurementError("blocked", "blocked"));
    render(<SpeedTest measurementBaseUrl="https://speed-measure.example" runTest={runTest} />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    await waitFor(() => {
      expect(screen.getByTestId("speed-test-error")).toHaveTextContent(
        "The measurement host is blocked. Try again later.",
      );
    });
  });

  it("shows session and warmup copy before download", async () => {
    let report: ((progress: SpeedProgress) => void) | undefined;
    const runTest = vi.fn(((_url: string, hooks?: { onProgress?: (progress: SpeedProgress) => void }) => {
      report = hooks?.onProgress;
      return new Promise<SpeedTestResult>(() => {
        // Held open so phase copy can be asserted.
      });
    }) as typeof runSpeedTest);

    render(<SpeedTest measurementBaseUrl="https://speed-measure.example" runTest={runTest} />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    await waitFor(() => {
      expect(screen.getByText("Opening a test session…")).toBeInTheDocument();
    });
    report?.({ phase: "warmup", bytes: 0, mbps: null, testsRemainingToday: 4 });
    await waitFor(() => {
      expect(screen.getByText("Warming up…")).toBeInTheDocument();
    });
    expect(screen.getByTestId("tests-remaining")).toHaveTextContent(
      "4 tests remaining today. A retry in the same minute may need to wait.",
    );
    report?.({ phase: "download", bytes: 0, mbps: null });
    await waitFor(() => {
      expect(screen.getByText("Measuring download…")).toBeInTheDocument();
    });
  });

  it("keeps the download number when a later phase fails", async () => {
    const runTest = vi.fn().mockRejectedValue(
      new MeasurementError("invalid", "The test failed. Try Start again.", undefined, {
        downloadMbps: 94.3,
        bytes: 12_500_000,
        elapsedSeconds: 1,
        colo: "IAD",
        regionLabel: "Cloudflare edge IAD",
        testsRemainingToday: 4,
      }),
    );
    render(<SpeedTest measurementBaseUrl="https://speed-measure.example" runTest={runTest} />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    await waitFor(() => {
      expect(screen.getByText("94.3")).toBeInTheDocument();
    });
    expect(screen.getByTestId("speed-test-error")).toHaveTextContent("The test failed. Try Start again.");
    expect(screen.getByTestId("tests-remaining")).toHaveTextContent(
      "4 tests remaining today. A retry in the same minute may need to wait.",
    );
    expect(screen.getByText(/for example IAD/)).toBeInTheDocument();
    expect(screen.getAllByText("—")).toHaveLength(2);
  });

  it("shows a cap-check failure", async () => {
    const runTest = vi.fn().mockRejectedValue(new MeasurementError("cap-check", "cap"));
    render(<SpeedTest measurementBaseUrl="https://speed-measure.example" runTest={runTest} />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    await waitFor(() => {
      expect(screen.getByTestId("speed-test-error")).toHaveTextContent(
        "The test cap could not be checked. Try again later.",
      );
    });
  });
});

