import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Accordion, AccordionActions } from "../components/accordion";
import { ClickAwayListener, Popover } from "../components/popover";
import { Snackbar } from "../components/snackbar";
import { Tooltip } from "../components/tooltip";
import { axe } from "../test-utils";

function PopoverHarness({ onClose }: { onClose?: () => void }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" ref={setAnchor} aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen((o) => !o)}>
        Details
      </button>
      <button type="button">Elsewhere</button>
      <Popover
        open={open}
        anchor={anchor}
        onClose={() => {
          onClose?.();
          setOpen(false);
        }}
      >
        <p>The content of the Popover.</p>
        <button type="button">Inside</button>
      </Popover>
    </>
  );
}

describe("Popover", () => {
  const trigger = () => screen.getByRole("button", { name: "Details" });

  it("renders nothing while closed and its content when open", async () => {
    const user = userEvent.setup();
    render(<PopoverHarness />);
    expect(screen.queryByText("The content of the Popover.")).toBeNull();
    await user.click(trigger());
    expect(screen.getByText("The content of the Popover.")).toBeInTheDocument();
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
  });

  it("is positioned fixed below the anchor", async () => {
    const user = userEvent.setup();
    render(<PopoverHarness />);
    await user.click(trigger());
    const box = screen.getByText("The content of the Popover.").parentElement!;
    expect(box.style.position).toBe("fixed");
    expect(box.style.top).toBe("8px"); // anchor bottom (0 in jsdom) + 8px gap
  });

  it("Escape closes it and calls onClose", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<PopoverHarness onClose={onClose} />);
    await user.click(trigger());
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("The content of the Popover.")).toBeNull();
  });

  it("closes on an outside mousedown but not on one inside or on the anchor", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<PopoverHarness onClose={onClose} />);
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Inside" }));
    expect(onClose).not.toHaveBeenCalled();
    await user.click(trigger()); // anchor: toggles closed via its own onClick, not via onClose
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.queryByText("The content of the Popover.")).toBeNull();
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Elsewhere" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("The content of the Popover.")).toBeNull();
  });

  it("stops listening once closed", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<PopoverHarness onClose={onClose} />);
    await user.click(trigger());
    await user.keyboard("{Escape}");
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Elsewhere" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("its content is reachable by Tab from the paper that received focus", async () => {
    const user = userEvent.setup();
    render(<PopoverHarness />);
    await user.click(trigger());
    await user.tab();
    expect(screen.getByRole("button", { name: "Inside" })).toHaveFocus();
  });

  describe("focus management", () => {
    const paper = () => screen.getByText("The content of the Popover.").parentElement!;

    it("moves focus into the popover on open", async () => {
      const user = userEvent.setup();
      render(<PopoverHarness />);
      await user.click(trigger());
      expect(paper()).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("button", { name: "Inside" })).toHaveFocus();
    });

    it("returns focus to the anchor when Escape closes it", async () => {
      const user = userEvent.setup();
      render(<PopoverHarness />);
      await user.click(trigger());
      await user.tab(); // focus the Inside button
      await user.keyboard("{Escape}");
      expect(screen.queryByText("The content of the Popover.")).toBeNull();
      expect(trigger()).toHaveFocus();
    });

    it("returns focus to the anchor when it closes from the keyboard-opened anchor too", async () => {
      const user = userEvent.setup();
      render(<PopoverHarness />);
      trigger().focus();
      await user.keyboard("{Enter}");
      expect(paper()).toHaveFocus();
      await user.keyboard("{Escape}");
      expect(trigger()).toHaveFocus();
    });

    it("does not steal focus back when the user clicked away onto another control", async () => {
      const user = userEvent.setup();
      render(<PopoverHarness />);
      await user.click(trigger());
      await user.click(screen.getByRole("button", { name: "Elsewhere" }));
      expect(screen.queryByText("The content of the Popover.")).toBeNull();
      expect(screen.getByRole("button", { name: "Elsewhere" })).toHaveFocus();
    });
  });

  describe("axe", () => {
    it("closed", async () => {
      const { container } = render(<PopoverHarness />);
      expect(await axe(container)).toHaveNoViolations();
    });
    it("open", async () => {
      const user = userEvent.setup();
      const { container } = render(<PopoverHarness />);
      await user.click(trigger());
      expect(await axe(container)).toHaveNoViolations();
    });
  });
});

describe("ClickAwayListener", () => {
  it("calls onClickAway for mousedowns outside its child only", async () => {
    const user = userEvent.setup();
    const onAway = vi.fn();
    render(
      <>
        <ClickAwayListener onClickAway={onAway}>
          <button type="button">In</button>
        </ClickAwayListener>
        <button type="button">Out</button>
      </>,
    );
    await user.click(screen.getByRole("button", { name: "In" }));
    expect(onAway).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Out" }));
    expect(onAway).toHaveBeenCalledTimes(1);
  });
});

describe("Tooltip", () => {
  const setup = () =>
    render(
      <>
        <Tooltip title="Delete item">
          <button type="button" aria-describedby="extra">
            Delete
          </button>
        </Tooltip>
        <span id="extra">Permanently</span>
        <button type="button">Next</button>
      </>,
    );
  const btn = () => screen.getByRole("button", { name: "Delete" });

  it("is hidden from the a11y tree and not linked until shown", () => {
    setup();
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(btn()).toHaveAttribute("aria-describedby", "extra");
  });

  it("shows on keyboard focus, describes the trigger (keeping its own describedby) and hides on blur", async () => {
    const user = userEvent.setup();
    setup();
    await user.tab();
    expect(btn()).toHaveFocus();
    const tip = screen.getByRole("tooltip");
    expect(tip).toHaveTextContent("Delete item");
    expect(tip).toHaveClass("md-tooltip-on");
    expect(btn().getAttribute("aria-describedby")!.split(" ")).toEqual([tip.id, "extra"]);
    expect(btn()).toHaveAccessibleDescription("Delete item Permanently");
    await user.tab();
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(btn()).toHaveAttribute("aria-describedby", "extra");
  });

  it("shows on hover and hides on mouse leave", async () => {
    const user = userEvent.setup();
    setup();
    await user.hover(btn());
    expect(screen.getByRole("tooltip")).toBeVisible();
    await user.unhover(btn());
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("Escape dismisses it without moving focus (WCAG 1.4.13)", async () => {
    const user = userEvent.setup();
    setup();
    await user.tab();
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(btn()).toHaveFocus();
    expect(btn()).toHaveAttribute("aria-describedby", "extra");
  });

  it("sets the placement data attribute", () => {
    render(
      <Tooltip title="t" placement="right">
        <button type="button">x</button>
      </Tooltip>,
    );
    expect(document.querySelector(".md-tooltip")).toHaveAttribute("data-place", "right");
  });

  describe("axe", () => {
    it("hidden", async () => {
      const { container } = setup();
      expect(await axe(container)).toHaveNoViolations();
    });
    it("shown", async () => {
      const user = userEvent.setup();
      const { container } = setup();
      await user.tab();
      expect(await axe(container)).toHaveNoViolations();
    });
  });
});

describe("Accordion", () => {
  const setup = (defaultOpen?: boolean) =>
    render(
      <>
        <Accordion title="Shipping" defaultOpen={defaultOpen}>
          <p>Ships in 2 days.</p>
          <AccordionActions>
            <button type="button">Track</button>
          </AccordionActions>
        </Accordion>
        <Accordion title="Returns">30-day returns.</Accordion>
      </>,
    );
  const details = () => document.querySelectorAll("details");
  const summary = (name: string) => screen.getByText(name).closest("summary")!;

  it("is collapsed by default and honours defaultOpen", () => {
    setup();
    expect(details()[0]).not.toHaveAttribute("open");
    expect(screen.getByText("Ships in 2 days.")).not.toBeVisible();
    document.body.innerHTML = "";
    setup(true);
    expect(details()[0]).toHaveAttribute("open");
    expect(screen.getByText("Ships in 2 days.")).toBeVisible();
  });

  it("the summary is reachable with Tab and toggles with click", async () => {
    const user = userEvent.setup();
    setup();
    await user.tab();
    expect(summary("Shipping")).toHaveFocus();
    await user.click(summary("Shipping"));
    expect(details()[0]).toHaveAttribute("open");
    expect(screen.getByText("Ships in 2 days.")).toBeVisible();
    await user.click(summary("Shipping"));
    expect(details()[0]).not.toHaveAttribute("open");
  });

  it("panels toggle independently and content inside an open panel is focusable", async () => {
    const user = userEvent.setup();
    setup();
    await user.click(summary("Returns"));
    expect(details()[1]).toHaveAttribute("open");
    expect(details()[0]).not.toHaveAttribute("open");
    await user.click(summary("Shipping"));
    await user.tab();
    expect(screen.getByRole("button", { name: "Track" })).toHaveFocus();
  });

  it("the expand icon is decorative", () => {
    setup();
    expect(summary("Shipping").querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  describe("axe", () => {
    it("collapsed", async () => {
      const { container } = setup();
      expect(await axe(container)).toHaveNoViolations();
    });
    it("expanded", async () => {
      const { container } = setup(true);
      expect(await axe(container)).toHaveNoViolations();
    });
  });
});

describe("Snackbar", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders nothing while closed", () => {
    render(<Snackbar open={false} onClose={() => {}} message="Saved" />);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("announces the message politely via role=status and shows the action", () => {
    render(<Snackbar open onClose={() => {}} message="Note archived" action={<button type="button">Undo</button>} />);
    expect(screen.getByRole("status")).toHaveTextContent("Note archived");
    expect(screen.getByRole("button", { name: "Undo" })).toBeInTheDocument();
  });

  it("auto-hides after autoHideDuration, once", () => {
    const onClose = vi.fn();
    render(<Snackbar open onClose={onClose} message="Saved" autoHideDuration={1000} />);
    act(() => vi.advanceTimersByTime(999));
    expect(onClose).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onClose).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(5000));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("defaults to 4s and does not restart the timer when onClose identity changes", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = render(<Snackbar open onClose={first} message="Saved" />);
    act(() => vi.advanceTimersByTime(3000));
    rerender(<Snackbar open onClose={second} message="Saved" />);
    act(() => vi.advanceTimersByTime(1000));
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it("closing early cancels the pending timer", () => {
    const onClose = vi.fn();
    const { rerender } = render(<Snackbar open onClose={onClose} message="Saved" autoHideDuration={1000} />);
    rerender(<Snackbar open={false} onClose={onClose} message="Saved" autoHideDuration={1000} />);
    act(() => vi.advanceTimersByTime(2000));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("the action button works", () => {
    const undo = vi.fn();
    render(<Snackbar open onClose={() => {}} message="Archived" action={<button type="button" onClick={undo}>Undo</button>} />);
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(undo).toHaveBeenCalledTimes(1);
  });

  it("axe: open with an action", async () => {
    vi.useRealTimers();
    const { container } = render(<Snackbar open onClose={() => {}} message="Archived" action={<button type="button">Undo</button>} />);
    await waitFor(async () => expect(await axe(container)).toHaveNoViolations());
  });
});
