import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { MenuItem, Select, SelectGroup } from "../components/select";
import { axe } from "../test-utils";

function Harness({
  initial = "",
  onChange,
  multiple,
  disabled,
}: {
  initial?: string | string[];
  onChange?: (v: string | string[]) => void;
  multiple?: boolean;
  disabled?: boolean;
}) {
  const [value, setValue] = useState<string | string[]>(initial);
  return (
    <Select
      label="Fruit"
      value={value}
      multiple={multiple}
      disabled={disabled}
      onChange={(v) => {
        setValue(v);
        onChange?.(v);
      }}
    >
      <MenuItem value="apple">Apple</MenuItem>
      <MenuItem value="banana">Banana</MenuItem>
      <MenuItem value="cherry">Cherry</MenuItem>
    </Select>
  );
}

const trigger = () => screen.getByRole("button", { name: /Fruit/ });
const options = () => screen.getAllByRole("option");

async function openWith(user: ReturnType<typeof userEvent.setup>, key: string) {
  trigger().focus();
  await user.keyboard(key);
  await screen.findByRole("listbox");
}

describe("Select", () => {
  it("exposes a collapsed button with listbox semantics", () => {
    render(<Harness />);
    const t = trigger();
    expect(t).toHaveAttribute("aria-haspopup", "listbox");
    expect(t).toHaveAttribute("aria-expanded", "false");
    expect(t).not.toHaveAttribute("aria-controls");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("opens on click and wires aria-expanded / aria-controls to the listbox", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(trigger());
    const list = await screen.findByRole("listbox");
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(trigger()).toHaveAttribute("aria-controls", list.id);
    expect(list).toHaveAccessibleName("Fruit");
    expect(options()).toHaveLength(3);
  });

  it.each([
    ["Enter", "{Enter}"],
    ["Space", " "],
    ["ArrowDown", "{ArrowDown}"],
  ])("opens with %s and focuses the first option when nothing is selected", async (_n, key) => {
    const user = userEvent.setup();
    render(<Harness />);
    await openWith(user, key);
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => expect(options()[0]).toHaveFocus());
  });

  it("focuses the selected option when opened", async () => {
    const user = userEvent.setup();
    render(<Harness initial="banana" />);
    await openWith(user, "{Enter}");
    await waitFor(() => expect(screen.getByRole("option", { name: "Banana" })).toHaveFocus());
    expect(screen.getByRole("option", { name: "Banana" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("option", { name: "Apple" })).toHaveAttribute("aria-selected", "false");
  });

  it("opens on the last option with ArrowUp/End and the first with Home", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Harness />);
    await openWith(user, "{ArrowUp}");
    await waitFor(() => expect(options()[2]).toHaveFocus());
    unmount();

    const second = render(<Harness />);
    await openWith(user, "{End}");
    await waitFor(() => expect(options()[2]).toHaveFocus());
    second.unmount();

    render(<Harness initial="cherry" />);
    await openWith(user, "{Home}");
    await waitFor(() => expect(options()[0]).toHaveFocus());
  });

  it("navigates options with arrows (wrapping), Home and End", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await openWith(user, "{Enter}");
    await waitFor(() => expect(options()[0]).toHaveFocus());
    await user.keyboard("{ArrowDown}");
    expect(options()[1]).toHaveFocus();
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(options()[0]).toHaveFocus(); // wraps forward
    await user.keyboard("{ArrowUp}");
    expect(options()[2]).toHaveFocus(); // wraps backward
    await user.keyboard("{Home}");
    expect(options()[0]).toHaveFocus();
    await user.keyboard("{End}");
    expect(options()[2]).toHaveFocus();
  });

  it("selects with Enter, fires onChange with the value, closes and refocuses the trigger", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await openWith(user, "{Enter}");
    await waitFor(() => expect(options()[0]).toHaveFocus());
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("banana");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(trigger()).toHaveFocus();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(trigger()).toHaveTextContent("Banana");
  });

  it("selects with Space and with a mouse click", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await openWith(user, "{Enter}");
    await waitFor(() => expect(options()[0]).toHaveFocus());
    await user.keyboard("{End} ");
    expect(onChange).toHaveBeenLastCalledWith("cherry");

    await user.click(trigger());
    await user.click(await screen.findByRole("option", { name: "Apple" }));
    expect(onChange).toHaveBeenLastCalledWith("apple");
    expect(trigger()).toHaveFocus();
  });

  it("closes on Escape without changing the value and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await openWith(user, "{Enter}");
    await waitFor(() => expect(options()[0]).toHaveFocus());
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(trigger()).toHaveFocus();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("closes on an outside mousedown", async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">outside</button>
        <Harness />
      </>,
    );
    await user.click(trigger());
    await screen.findByRole("listbox");
    await user.click(screen.getByRole("button", { name: "outside" }));
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("closes when Tab leaves the listbox", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await openWith(user, "{Enter}");
    await waitFor(() => expect(options()[0]).toHaveFocus());
    await user.tab();
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("toggles the trigger closed on a second click", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(trigger());
    await screen.findByRole("listbox");
    await user.click(trigger());
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("multiple: marks the listbox multiselectable, keeps it open, and reports arrays", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness multiple initial={[]} onChange={onChange} />);
    await openWith(user, "{Enter}");
    expect(screen.getByRole("listbox")).toHaveAttribute("aria-multiselectable", "true");
    await waitFor(() => expect(options()[0]).toHaveFocus());
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(["apple"]);
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(["apple", "cherry"]);
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await user.keyboard("{ArrowUp}{ArrowUp}{Enter}");
    // cherry -> banana -> apple, then deselect apple
    expect(onChange).toHaveBeenLastCalledWith(["cherry"]);
    expect(trigger()).toHaveTextContent("Cherry");
  });

  it("skips non-option children such as SelectGroup headers", async () => {
    const user = userEvent.setup();
    render(
      <Select label="Fruit" value="" onChange={() => {}}>
        <SelectGroup>Citrus</SelectGroup>
        <MenuItem value="lemon">Lemon</MenuItem>
      </Select>,
    );
    await user.click(trigger());
    expect(await screen.findAllByRole("option")).toHaveLength(1);
  });

  it("does not open when disabled", async () => {
    const user = userEvent.setup();
    render(<Harness disabled />);
    expect(trigger()).toBeDisabled();
    await user.click(trigger());
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  describe("axe", () => {
    it("has no violations when closed", async () => {
      const { container } = render(<Harness initial="apple" />);
      expect(await axe(container)).toHaveNoViolations();
    });

    it("has no violations when open", async () => {
      const user = userEvent.setup();
      const { container } = render(<Harness initial="apple" />);
      await user.click(trigger());
      await screen.findByRole("listbox");
      expect(await axe(container)).toHaveNoViolations();
    });

    it("has no violations when open in multiple mode with groups", async () => {
      const user = userEvent.setup();
      const { container } = render(
        <Select label="Fruit" value={["lemon"]} multiple checkmark onChange={() => {}}>
          <SelectGroup>Citrus</SelectGroup>
          <MenuItem value="lemon">Lemon</MenuItem>
          <MenuItem value="lime">Lime</MenuItem>
        </Select>,
      );
      await user.click(trigger());
      await screen.findByRole("listbox");
      expect(await axe(container)).toHaveNoViolations();
    });
  });
});
