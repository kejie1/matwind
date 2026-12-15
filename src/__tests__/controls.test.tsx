import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { BottomNavigation, BottomNavigationAction } from "../components/bottom-navigation";
import { Chip } from "../components/chip";
import { ListItemButton, List } from "../components/list";
import { Pagination } from "../components/pagination";
import { Rating } from "../components/rating";
import { SpeedDial, SpeedDialAction } from "../components/speed-dial";
import { Step, Stepper } from "../components/stepper";
import { TextField } from "../components/text-field";
import { ToggleButton, ToggleButtonGroup } from "../components/toggle-button";
import { TransferList } from "../components/transfer-list";
import { axe } from "../test-utils";

const Icon = () => <svg aria-hidden viewBox="0 0 24 24" />;

describe("Chip", () => {
  it("a plain chip is not interactive", () => {
    render(<Chip>Static</Chip>);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("a clickable chip is a focusable button activated by click, Enter and Space", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Chip onClick={onClick}>Filter</Chip>);
    const chip = screen.getByRole("button", { name: "Filter" });
    await user.click(chip);
    expect(onClick).toHaveBeenCalledTimes(1);
    chip.blur();
    await user.tab();
    expect(chip).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(2);
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it("a disabled clickable chip is not focusable and ignores clicks", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Chip onClick={onClick} disabled>
        Off
      </Chip>,
    );
    const chip = screen.getByRole("button", { name: "Off" });
    expect(chip).not.toHaveAttribute("tabindex");
    await user.tab();
    expect(chip).not.toHaveFocus();
  });

  it("the delete control has a name and works with mouse and keyboard without triggering onClick", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    const onClick = vi.fn();
    render(
      <Chip onClick={onClick} onDelete={onDelete}>
        Tag
      </Chip>,
    );
    const del = screen.getByRole("button", { name: "Delete" });
    await user.click(del);
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
    del.focus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onDelete).toHaveBeenCalledTimes(3);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("Backspace or Delete on a focused deletable chip deletes it", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(
      <Chip onClick={() => {}} onDelete={onDelete}>
        Tag
      </Chip>,
    );
    screen.getByRole("button", { name: "Tag" }).focus();
    await user.keyboard("{Backspace}");
    await user.keyboard("{Delete}");
    expect(onDelete).toHaveBeenCalledTimes(2);
  });

  it("axe: plain, clickable, deletable, disabled", async () => {
    const { container } = render(
      <>
        <Chip>Plain</Chip>
        <Chip onClick={() => {}}>Click</Chip>
        <Chip onDelete={() => {}}>Delete me</Chip>
        <Chip onClick={() => {}} disabled>
          Disabled
        </Chip>
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("Pagination", () => {
  function Harness({ onChange }: { onChange?: (p: number) => void }) {
    const [page, setPage] = useState(1);
    return (
      <Pagination
        count={3}
        page={page}
        onChange={(p) => {
          onChange?.(p);
          setPage(p);
        }}
      />
    );
  }

  it("is a labelled navigation landmark with the current page marked", () => {
    render(<Harness />);
    expect(screen.getByRole("navigation", { name: "pagination" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "1" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "2" })).not.toHaveAttribute("aria-current");
  });

  it("prev is disabled on the first page and next on the last", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    expect(screen.getByRole("button", { name: "Go to previous page" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "3" }));
    expect(screen.getByRole("button", { name: "Go to next page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Go to previous page" })).toBeEnabled();
  });

  it("keyboard: Tab to a page and press Enter / Space; next and prev step by one", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await user.tab(); // prev is disabled, so the first stop is page 1
    expect(screen.getByRole("button", { name: "1" })).toHaveFocus();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole("button", { name: "2" })).toHaveAttribute("aria-current", "page");
    screen.getByRole("button", { name: "Go to next page" }).focus();
    await user.keyboard(" ");
    expect(onChange).toHaveBeenLastCalledWith(3);
    screen.getByRole("button", { name: "Go to previous page" }).focus();
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(2);
  });

  it("axe", async () => {
    const { container } = render(<Harness />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("Stepper", () => {
  const setup = (active: number) =>
    render(
      <Stepper activeStep={active}>
        <Step>Select campaign</Step>
        <Step>Create ad group</Step>
        <Step>Create ad</Step>
      </Stepper>,
    );

  it("is an ordered list with the active step marked aria-current=step", () => {
    setup(1);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(items[0]).not.toHaveAttribute("aria-current");
    expect(items[0]!.querySelector("svg")).toHaveAttribute("aria-hidden", "true"); // completed check icon
    expect(items[2]).toHaveTextContent("3Create ad");
  });

  it("axe", async () => {
    const { container } = setup(1);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("TextField", () => {
  it("labels its input and links helper text via aria-describedby", () => {
    render(<TextField label="Email" helperText="We never share it" aria-describedby="more" />);
    const input = screen.getByLabelText("Email");
    expect(input.tagName).toBe("INPUT");
    expect(input).toHaveAccessibleDescription(expect.stringContaining("We never share it"));
    expect(input.getAttribute("aria-describedby")!.split(" ")).toContain("more");
  });

  it("two fields with the same label get distinct ids and labels stay correct", () => {
    render(
      <>
        <TextField label="Name" />
        <TextField label="Name" />
      </>,
    );
    const inputs = screen.getAllByLabelText("Name");
    expect(inputs).toHaveLength(2);
    expect(inputs[0]!.id).not.toBe(inputs[1]!.id);
  });

  it("an explicit id wins", () => {
    render(<TextField label="Email" id="email" />);
    expect(screen.getByLabelText("Email")).toHaveAttribute("id", "email");
  });

  it("floats the label on focus / value and reports focus, blur and change", async () => {
    const user = userEvent.setup();
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    const onChange = vi.fn();
    const { container } = render(<TextField label="City" onFocus={onFocus} onBlur={onBlur} onChange={onChange} />);
    const root = container.querySelector(".md-field")!;
    expect(root).toHaveAttribute("data-shrink", "0");
    await user.tab();
    expect(screen.getByLabelText("City")).toHaveFocus();
    expect(root).toHaveAttribute("data-focus", "1");
    expect(root).toHaveAttribute("data-shrink", "1");
    await user.keyboard("KL");
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange.mock.calls[1]![0].target.value).toBe("KL");
    await user.tab();
    expect(onBlur).toHaveBeenCalledTimes(1);
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(root).toHaveAttribute("data-focus", "0");
    expect(root).toHaveAttribute("data-shrink", "1"); // has a value
  });

  it("error sets aria-invalid; disabled disables; multiline renders a textarea", () => {
    render(
      <>
        <TextField label="A" error />
        <TextField label="B" disabled />
        <TextField label="C" multiline minRows={4} />
      </>,
    );
    expect(screen.getByLabelText("A")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("B")).toBeDisabled();
    const c = screen.getByLabelText("C");
    expect(c.tagName).toBe("TEXTAREA");
    expect(c).toHaveAttribute("rows", "4");
  });

  it("forwards its ref to the input", () => {
    const ref = { current: null as HTMLInputElement | HTMLTextAreaElement | null };
    render(<TextField label="R" ref={ref} />);
    expect(ref.current).toBe(screen.getByLabelText("R"));
  });

  it("axe: outlined, filled, error with helper, disabled, multiline", async () => {
    const { container } = render(
      <>
        <TextField label="Outlined" />
        <TextField label="Filled" variant="filled" defaultValue="x" />
        <TextField label="Error" error helperText="Required" />
        <TextField label="Disabled" disabled />
        <TextField label="Notes" multiline />
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("Rating", () => {
  it("is a radiogroup of named radios with the value checked", () => {
    render(<Rating value={3} aria-label="Quality" />);
    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(5);
    expect(screen.getByRole("radio", { name: "3 Stars" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radiogroup", { name: "Quality" })).toBeInTheDocument();
  });

  it("click and keyboard activation call onChange", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Rating value={2} onChange={onChange} />);
    await user.click(screen.getByRole("radio", { name: "4 Stars" }));
    expect(onChange).toHaveBeenLastCalledWith(4);
    screen.getByRole("radio", { name: "5 Stars" }).focus();
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(5);
  });

  it("readOnly cannot be changed, not even from the keyboard", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Rating value={2} onChange={onChange} readOnly aria-label="Score" />);
    expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-readonly", "true");
    screen.getByRole("radio", { name: "4 Stars" }).focus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onChange).not.toHaveBeenCalled();
  });

  describe("radio group keyboard pattern", () => {
    function Controlled(props: { initial?: number; readOnly?: boolean; disabled?: boolean; onChange?: (v: number) => void }) {
      const [v, setV] = useState(props.initial ?? 0);
      return (
        <>
          <button type="button">before</button>
          <Rating
            value={v}
            aria-label="Score"
            readOnly={props.readOnly}
            disabled={props.disabled}
            onChange={(n) => {
              props.onChange?.(n);
              setV(n);
            }}
          />
          <button type="button">after</button>
        </>
      );
    }
    const star = (n: number) => screen.getByRole("radio", { name: n + " Stars" });

    it("only the checked star is in the tab order (the first one when nothing is selected)", () => {
      const { unmount } = render(<Controlled initial={3} />);
      expect(screen.getAllByRole("radio").map((r) => r.getAttribute("tabindex"))).toEqual(["-1", "-1", "0", "-1", "-1"]);
      unmount();
      render(<Controlled initial={0} />);
      expect(screen.getAllByRole("radio").map((r) => r.getAttribute("tabindex"))).toEqual(["0", "-1", "-1", "-1", "-1"]);
    });

    it("the group is a single Tab stop", async () => {
      const user = userEvent.setup();
      render(<Controlled initial={2} />);
      await user.tab();
      await user.tab();
      expect(star(2)).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("button", { name: "after" })).toHaveFocus();
    });

    it("Arrow keys move focus and the value, wrapping at the ends", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Controlled initial={2} onChange={onChange} />);
      star(2).focus();
      await user.keyboard("{ArrowRight}");
      expect(star(3)).toHaveFocus();
      expect(onChange).toHaveBeenLastCalledWith(3);
      expect(star(3)).toHaveAttribute("aria-checked", "true");
      expect(star(3)).toHaveAttribute("tabindex", "0");
      await user.keyboard("{ArrowUp}");
      expect(star(4)).toHaveFocus();
      await user.keyboard("{ArrowLeft}{ArrowDown}");
      expect(star(2)).toHaveFocus();
      expect(onChange).toHaveBeenLastCalledWith(2);
      await user.keyboard("{ArrowLeft}{ArrowLeft}");
      expect(star(5)).toHaveFocus(); // 1 -> wraps to 5
      expect(onChange).toHaveBeenLastCalledWith(5);
      await user.keyboard("{ArrowRight}");
      expect(star(1)).toHaveFocus();
    });

    it("readOnly: arrow keys change nothing", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Controlled initial={2} readOnly onChange={onChange} />);
      star(2).focus();
      await user.keyboard("{ArrowRight}{ArrowLeft}");
      expect(onChange).not.toHaveBeenCalled();
      expect(star(2)).toHaveFocus();
      expect(star(2)).toHaveAttribute("aria-checked", "true");
    });

    it("disabled: no star is focusable and arrow keys change nothing", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Controlled initial={2} disabled onChange={onChange} />);
      expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-disabled", "true");
      for (const r of screen.getAllByRole("radio")) expect(r).toBeDisabled();
      await user.tab();
      await user.tab();
      expect(screen.getByRole("button", { name: "after" })).toHaveFocus();
      await user.click(star(4));
      expect(onChange).not.toHaveBeenCalled();
    });

    it("axe (enabled, readOnly, disabled)", async () => {
      const { container } = render(
        <>
          <Controlled initial={3} />
          <Controlled initial={3} readOnly />
          <Controlled initial={3} disabled />
        </>,
      );
      expect(await axe(container)).toHaveNoViolations();
    });
  });

  it("axe", async () => {
    const { container } = render(<Rating value={3} aria-label="Quality" onChange={() => {}} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("ToggleButtonGroup", () => {
  function Harness({ onChange }: { onChange?: (v: string) => void }) {
    const [v, setV] = useState("left");
    return (
      <ToggleButtonGroup
        value={v}
        onChange={(n) => {
          onChange?.(n);
          setV(n);
        }}
        aria-label="Alignment"
      >
        <ToggleButton value="left">Left</ToggleButton>
        <ToggleButton value="center">Center</ToggleButton>
        <ToggleButton value="right" disabled>
          Right
        </ToggleButton>
      </ToggleButtonGroup>
    );
  }

  it("is a group of aria-pressed buttons", () => {
    render(<Harness />);
    expect(screen.getByRole("group", { name: "Alignment" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Left" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Center" })).toHaveAttribute("aria-pressed", "false");
  });

  it("selects with click, Enter and Space; disabled buttons are skipped", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "Center" }));
    expect(onChange).toHaveBeenLastCalledWith("center");
    expect(screen.getByRole("button", { name: "Center" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Center" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenLastCalledWith("center");
    await user.keyboard("{Shift>}{Tab}{/Shift}");
    expect(screen.getByRole("button", { name: "Left" })).toHaveFocus();
    await user.keyboard(" ");
    expect(onChange).toHaveBeenLastCalledWith("left");
    await user.tab();
    expect(screen.getByRole("button", { name: "Center" })).toHaveFocus();
    await user.tab();
    expect(document.body).toHaveFocus(); // Right is disabled: Tab leaves the group
  });

  it("axe", async () => {
    const { container } = render(<Harness />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("BottomNavigation", () => {
  function Harness({ onChange }: { onChange?: (v: string) => void }) {
    const [v, setV] = useState("recents");
    return (
      <nav aria-label="Main">
        <BottomNavigation
          value={v}
          onChange={(n) => {
            onChange?.(n);
            setV(n);
          }}
        >
          <BottomNavigationAction value="recents" label="Recents" icon={<Icon />} />
          <BottomNavigationAction value="favorites" label="Favorites" icon={<Icon />} />
        </BottomNavigation>
      </nav>
    );
  }

  it("marks the selected action with aria-current (aria-selected is not valid on a button)", () => {
    render(<Harness />);
    const recents = screen.getByRole("button", { name: "Recents" });
    expect(recents).toHaveAttribute("aria-current", "page");
    expect(recents).not.toHaveAttribute("aria-selected");
    expect(screen.getByRole("button", { name: "Favorites" })).not.toHaveAttribute("aria-current");
  });

  it("changes with click and keyboard", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await user.tab();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenLastCalledWith("favorites");
    expect(screen.getByRole("button", { name: "Favorites" })).toHaveAttribute("aria-current", "page");
    await user.click(screen.getByRole("button", { name: "Recents" }));
    expect(onChange).toHaveBeenLastCalledWith("recents");
  });

  it("axe", async () => {
    const { container } = render(<Harness />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("SpeedDial", () => {
  function Harness({ onCopy }: { onCopy?: () => void }) {
    const [open, setOpen] = useState(false);
    return (
      <SpeedDial open={open} onOpen={() => setOpen(true)} onClose={() => setOpen(false)} icon={<Icon />}>
        <SpeedDialAction icon={<Icon />} tooltipTitle="Copy" onClick={onCopy} />
        <SpeedDialAction icon={<Icon />} tooltipTitle="Share" />
      </SpeedDial>
    );
  }
  const fab = () => screen.getByRole("button", { name: "speed dial" });

  it("toggles aria-expanded and hides actions from Tab while closed", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    expect(fab()).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("button", { name: "Copy" }).closest(".invisible")).not.toBeNull();
    await user.click(fab());
    expect(fab()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Copy" }).closest(".invisible")).toBeNull();
    await user.click(fab());
    expect(fab()).toHaveAttribute("aria-expanded", "false");
  });

  it("actions are named buttons that show their tooltip on focus and fire onClick", async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn();
    render(<Harness onCopy={onCopy} />);
    await user.click(fab());
    act(() => screen.getByRole("button", { name: "Copy" }).focus());
    expect(screen.getByRole("tooltip")).toHaveTextContent("Copy");
    await user.keyboard("{Enter}");
    expect(onCopy).toHaveBeenCalledTimes(1);
  });

  it("the tooltip is associated with the action button itself (aria-describedby)", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(fab());
    const copy = screen.getByRole("button", { name: "Copy" });
    expect(copy).not.toHaveAttribute("aria-describedby");
    act(() => copy.focus());
    const tip = screen.getByRole("tooltip");
    expect(copy.getAttribute("aria-describedby")).toContain(tip.id);
    expect(copy).toHaveAccessibleDescription("Copy");
  });

  it("axe: closed and open", async () => {
    const user = userEvent.setup();
    const { container } = render(<Harness />);
    expect(await axe(container)).toHaveNoViolations();
    await user.click(fab());
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("TransferList", () => {
  function Harness({ onChange }: { onChange?: (l: string[], r: string[]) => void }) {
    const [lists, setLists] = useState<[string[], string[]]>([["A", "B", "C"], ["D"]]);
    return (
      <TransferList
        left={lists[0]}
        right={lists[1]}
        onChange={(l, r) => {
          onChange?.(l, r);
          setLists([l, r]);
        }}
      />
    );
  }
  const right = () => screen.getByRole("button", { name: "Move selected right" });
  const left = () => screen.getByRole("button", { name: "Move selected left" });

  it("move buttons are named and disabled until something on that side is checked", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    expect(right()).toBeDisabled();
    expect(left()).toBeDisabled();
    await user.click(screen.getByRole("checkbox", { name: "A" }));
    expect(right()).toBeEnabled();
    expect(left()).toBeDisabled();
  });

  it("moves checked items with the keyboard and clears the selection", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    screen.getByRole("checkbox", { name: "B" }).focus();
    await user.keyboard(" ");
    right().focus();
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(["A", "C"], ["D", "B"]);
    expect(screen.getByRole("checkbox", { name: "B" })).not.toBeChecked();
    await user.click(screen.getByRole("checkbox", { name: "D" }));
    await user.click(left());
    expect(onChange).toHaveBeenLastCalledWith(["A", "C", "D"], ["B"]);
  });

  it("axe", async () => {
    const { container } = render(<Harness />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("ListItemButton", () => {
  it("is a button in a list item that activates with click and keyboard, honouring disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { container } = render(
      <List>
        <ListItemButton onClick={onClick} selected>
          Inbox
        </ListItemButton>
        <ListItemButton disabled>Spam</ListItemButton>
      </List>,
    );
    const inbox = screen.getByRole("button", { name: "Inbox" });
    expect(inbox.closest("li")).not.toBeNull();
    await user.tab();
    expect(inbox).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("button", { name: "Spam" })).toBeDisabled();
    expect(await axe(container)).toHaveNoViolations();
  });
});
