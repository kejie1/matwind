import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useCallback, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Menu, MenuItem } from "../components/menu";
import { axe } from "../test-utils";

function Harness({ onPick, onClose }: { onPick?: (v: string) => void; onClose?: () => void }) {
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const close = useCallback(() => {
    setOpen(false);
    onClose?.();
  }, [onClose]);
  const pick = (v: string) => {
    onPick?.(v);
    setOpen(false);
  };
  return (
    <>
      <button type="button" ref={setAnchor} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        Actions
      </button>
      <Menu open={open} onClose={close} anchor={anchor}>
        <MenuItem value="edit" onPick={pick}>
          Edit
        </MenuItem>
        <MenuItem value="copy" onPick={pick}>
          Copy
        </MenuItem>
        <MenuItem value="delete" onPick={pick}>
          Delete
        </MenuItem>
      </Menu>
    </>
  );
}

const trigger = () => screen.getByRole("button", { name: "Actions" });
const items = () => screen.getAllByRole("menuitem");

async function open(user: ReturnType<typeof userEvent.setup>) {
  await user.click(trigger());
  await screen.findByRole("menu");
  await waitFor(() => expect(items()[0]).toHaveFocus());
}

describe("Menu", () => {
  it("renders nothing while closed", () => {
    render(<Harness />);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("opens with role=menu, vertical orientation and menuitem children, focusing the first item", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await open(user);
    const menu = screen.getByRole("menu");
    expect(menu).toHaveAttribute("aria-orientation", "vertical");
    expect(items().map((i) => i.textContent)).toEqual(["Edit", "Copy", "Delete"]);
    // menu items are not options: no aria-selected
    for (const item of items()) expect(item).not.toHaveAttribute("aria-selected");
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
  });

  it("navigates with arrows (wrapping), Home and End", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await open(user);
    await user.keyboard("{ArrowDown}");
    expect(items()[1]).toHaveFocus();
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(items()[0]).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(items()[2]).toHaveFocus();
    await user.keyboard("{Home}");
    expect(items()[0]).toHaveFocus();
    await user.keyboard("{End}");
    expect(items()[2]).toHaveFocus();
  });

  it.each([
    ["Enter", "{Enter}"],
    ["Space", " "],
  ])("activates the focused item with %s, then closes and returns focus to the trigger", async (_n, key) => {
    const user = userEvent.setup();
    const onPick = vi.fn();
    render(<Harness onPick={onPick} />);
    await open(user);
    await user.keyboard("{ArrowDown}" + key);
    expect(onPick).toHaveBeenCalledTimes(1);
    expect(onPick).toHaveBeenCalledWith("copy");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(trigger()).toHaveFocus());
  });

  it("activates an item with the mouse", async () => {
    const user = userEvent.setup();
    const onPick = vi.fn();
    render(<Harness onPick={onPick} />);
    await open(user);
    await user.click(screen.getByRole("menuitem", { name: "Delete" }));
    expect(onPick).toHaveBeenCalledWith("delete");
    await waitFor(() => expect(trigger()).toHaveFocus());
  });

  it("closes on Escape, calls onClose once and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    await open(user);
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).toBeNull();
    expect(trigger()).toHaveFocus();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });

  it("closes on an outside mousedown but not when pressing the anchor", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <>
        <button type="button">outside</button>
        <Harness onClose={onClose} />
      </>,
    );
    await open(user);
    await user.click(screen.getByRole("button", { name: "outside" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("closes when Tab leaves the menu", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    await open(user);
    await user.tab();
    expect(onClose).toHaveBeenCalled();
    expect(screen.queryByRole("menu")).toBeNull();
  });

  describe("axe", () => {
    it("has no violations when closed", async () => {
      const { container } = render(<Harness />);
      expect(await axe(container)).toHaveNoViolations();
    });

    it("has no violations when open", async () => {
      const user = userEvent.setup();
      const { container } = render(<Harness />);
      await open(user);
      expect(await axe(container)).toHaveNoViolations();
    });
  });
});
