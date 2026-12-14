import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Slider } from "../components/slider";
import { axe } from "../test-utils";

// The Slider wraps a native <input type="range">. Browsers implement its keyboard
// behaviour (arrows / PageUp / PageDown / Home / End) and exposes the implicit
// slider role + value semantics (so there is no aria-valuenow to set manually).
// jsdom implements neither stepping nor those keys, so the change event is
// dispatched directly (as the browser would after a key press or drag), and
// the semantics are asserted on the element's native attributes.

function Harness({ onChange }: { onChange?: (v: number) => void }) {
  const [v, setV] = useState(30);
  return (
    <>
      <Slider
        aria-label="Volume"
        value={v}
        min={0}
        max={50}
        step={5}
        onChange={(n) => {
          setV(n);
          onChange?.(n);
        }}
      />
      <output data-testid="out">{v}</output>
    </>
  );
}

describe("Slider", () => {
  it("is a native range input with the slider role, name, range and value", () => {
    render(<Harness />);
    const s = screen.getByRole("slider", { name: "Volume" }) as HTMLInputElement;
    expect(s.tagName).toBe("INPUT");
    expect(s).toHaveAttribute("type", "range");
    expect(s).toHaveAttribute("min", "0");
    expect(s).toHaveAttribute("max", "50");
    expect(s).toHaveAttribute("step", "5");
    expect(s).toHaveValue("30");
  });

  it("is focusable with Tab", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.tab();
    expect(screen.getByRole("slider")).toHaveFocus();
  });

  it("reports changes as a number (not the event or a string)", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    fireEvent.change(screen.getByRole("slider"), { target: { value: "45" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(45);
    expect(screen.getByTestId("out")).toHaveTextContent("45");
    expect(screen.getByRole("slider")).toHaveValue("45");
  });

  it("draws the fill and thumb at the value's percentage of the range", () => {
    const { container } = render(<Harness />);
    const thumb = container.querySelector<HTMLElement>("span[style*='left: 60%']");
    expect(thumb).not.toBeNull(); // (30 - 0) / 50 = 60%
    fireEvent.change(screen.getByRole("slider"), { target: { value: "50" } });
    expect(container.querySelector("span[style*='left: 100%']")).not.toBeNull();
    expect(container.querySelector("span[style*='width: 100%']")).not.toBeNull();
  });

  it("handles a zero-width range without NaN positions", () => {
    const { container } = render(<Slider aria-label="Fixed" value={5} min={5} max={5} onChange={() => {}} />);
    expect(container.querySelector("span[style*='left: 0%']")).not.toBeNull();
    expect(container.innerHTML).not.toContain("NaN");
  });

  it("can be disabled", async () => {
    const user = userEvent.setup();
    render(<Slider aria-label="Volume" value={10} disabled onChange={() => {}} />);
    expect(screen.getByRole("slider")).toBeDisabled();
    await user.tab();
    expect(screen.getByRole("slider")).not.toHaveFocus();
  });

  it("forwards the ref to the input", () => {
    let el: HTMLInputElement | null = null;
    render(<Slider aria-label="Volume" value={1} onChange={() => {}} ref={(n) => (el = n)} />);
    expect(el).toBeInstanceOf(HTMLInputElement);
  });

  describe("axe", () => {
    it("has no violations in a typical state", async () => {
      const { container } = render(<Harness />);
      expect(await axe(container)).toHaveNoViolations();
    });

    it("has no violations when disabled", async () => {
      const { container } = render(<Slider aria-label="Volume" value={10} disabled onChange={() => {}} />);
      expect(await axe(container)).toHaveNoViolations();
    });
  });
});
