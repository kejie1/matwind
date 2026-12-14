import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Checkbox } from "../components/checkbox";
import { Radio, RadioGroup } from "../components/radio";
import { Switch } from "../components/switch";
import { axe } from "../test-utils";

describe("Checkbox", () => {
  it("passes the real change event to onChange (uncontrolled)", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Checkbox aria-label="Agree" onChange={onChange} />);
    const box = screen.getByRole("checkbox", { name: "Agree" });
    expect(box).not.toBeChecked();
    await user.click(box);
    expect(onChange).toHaveBeenCalledTimes(1);
    const event = onChange.mock.calls[0]![0];
    expect(event.type).toBe("change");
    expect(event.target).toBe(box);
    expect(event.target.checked).toBe(true);
    expect(box).toBeChecked();
    expect(box).toHaveAttribute("aria-checked", "true");
    await user.click(box);
    expect(onChange.mock.calls[1]![0].target.checked).toBe(false);
    expect(box).not.toBeChecked();
  });

  it("is toggled by Space and honours defaultChecked", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Checkbox aria-label="Agree" defaultChecked onChange={onChange} />);
    const box = screen.getByRole("checkbox");
    expect(box).toBeChecked();
    await user.tab();
    expect(box).toHaveFocus();
    await user.keyboard(" ");
    expect(onChange.mock.calls[0]![0].target.checked).toBe(false);
    expect(box).not.toBeChecked();
  });

  it("stays controlled by the checked prop", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(<Checkbox aria-label="Agree" checked={false} onChange={onChange} />);
    const box = screen.getByRole("checkbox");
    await user.click(box);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(box).not.toBeChecked(); // parent did not accept the change
    rerender(<Checkbox aria-label="Agree" checked onChange={onChange} />);
    expect(box).toBeChecked();
  });

  it("indeterminate sets aria-checked=mixed and the DOM property", () => {
    render(<Checkbox aria-label="Some" indeterminate checked={false} onChange={() => {}} />);
    const box = screen.getByRole("checkbox") as HTMLInputElement;
    expect(box).toHaveAttribute("aria-checked", "mixed");
    expect(box.indeterminate).toBe(true);
  });

  it("does not fire onChange when disabled", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Checkbox aria-label="Agree" disabled onChange={onChange} />);
    await user.click(screen.getByRole("checkbox"));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("axe: no violations (unchecked, checked, indeterminate, disabled)", async () => {
    const { container } = render(
      <div>
        <Checkbox aria-label="A" />
        <Checkbox aria-label="B" defaultChecked />
        <Checkbox aria-label="C" indeterminate checked={false} onChange={() => {}} />
        <Checkbox aria-label="D" disabled />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("Switch", () => {
  it("has the switch role and passes the real change event to onChange", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Switch aria-label="Wi-Fi" onChange={onChange} />);
    const sw = screen.getByRole("switch", { name: "Wi-Fi" });
    expect(sw).not.toBeChecked();
    await user.click(sw);
    expect(onChange).toHaveBeenCalledTimes(1);
    const event = onChange.mock.calls[0]![0];
    expect(event.type).toBe("change");
    expect(event.target).toBe(sw);
    expect(event.target.checked).toBe(true);
    expect(sw).toBeChecked();
  });

  it("toggles with Space", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Switch aria-label="Wi-Fi" onChange={onChange} />);
    await user.tab();
    await user.keyboard(" ");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("switch")).toBeChecked();
  });

  it("stays controlled by the checked prop", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [on, setOn] = useState(false);
      return <Switch aria-label="Wi-Fi" checked={on} onChange={(e) => setOn(e.target.checked)} />;
    }
    render(<Controlled />);
    await user.click(screen.getByRole("switch"));
    expect(screen.getByRole("switch")).toBeChecked();
    await user.click(screen.getByRole("switch"));
    expect(screen.getByRole("switch")).not.toBeChecked();
  });

  it("axe: no violations (off, on, disabled)", async () => {
    const { container } = render(
      <div>
        <Switch aria-label="A" />
        <Switch aria-label="B" defaultChecked />
        <Switch aria-label="C" disabled />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("Radio", () => {
  it("standalone: onChange receives the real change event", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Radio aria-label="Solo" value="solo" name="solo" checked={false} onChange={onChange} />);
    const radio = screen.getByRole("radio", { name: "Solo" });
    await user.click(radio);
    expect(onChange).toHaveBeenCalledTimes(1);
    const event = onChange.mock.calls[0]![0];
    expect(event.type).toBe("change");
    expect(event.target).toBe(radio);
    expect(event.target.value).toBe("solo");
  });

  it("in a group: selection updates, group onChange gets the value, and each Radio onChange gets the event", async () => {
    const user = userEvent.setup();
    const onGroup = vi.fn();
    const onRadio = vi.fn();
    render(
      <RadioGroup defaultValue="a" onChange={onGroup}>
        <Radio aria-label="A" value="a" />
        <Radio aria-label="B" value="b" onChange={onRadio} />
        <Radio aria-label="C" value="c" />
      </RadioGroup>,
    );
    expect(screen.getByRole("radiogroup")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "A" })).toBeChecked();
    await user.click(screen.getByRole("radio", { name: "B" }));
    expect(onGroup).toHaveBeenCalledTimes(1);
    expect(onGroup).toHaveBeenCalledWith("b");
    expect(onRadio).toHaveBeenCalledTimes(1);
    expect(onRadio.mock.calls[0]![0].type).toBe("change");
    expect(screen.getByRole("radio", { name: "B" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "A" })).not.toBeChecked();
  });

  it("in a group: radios share a name and arrow keys move the selection", async () => {
    const user = userEvent.setup();
    const onGroup = vi.fn();
    render(
      <RadioGroup defaultValue="a" onChange={onGroup}>
        <Radio aria-label="A" value="a" />
        <Radio aria-label="B" value="b" />
      </RadioGroup>,
    );
    const [a, b] = screen.getAllByRole("radio") as HTMLInputElement[];
    expect(a!.name).toBeTruthy();
    expect(a!.name).toBe(b!.name);
    await user.tab();
    expect(a).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(onGroup).toHaveBeenLastCalledWith("b");
    expect(b).toBeChecked();
  });

  it("does not fire onChange when disabled", async () => {
    const user = userEvent.setup();
    const onRadio = vi.fn();
    render(
      <RadioGroup>
        <Radio aria-label="A" value="a" disabled onChange={onRadio} />
      </RadioGroup>,
    );
    await user.click(screen.getByRole("radio"));
    expect(onRadio).not.toHaveBeenCalled();
  });

  it("axe: no violations for a radio group", async () => {
    const { container } = render(
      <div role="group" aria-label="Size">
        <RadioGroup defaultValue="a">
          <Radio aria-label="Small" value="a" />
          <Radio aria-label="Large" value="b" />
          <Radio aria-label="Off" value="c" disabled />
        </RadioGroup>
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
