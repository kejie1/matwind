import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Tab, TabPanel, Tabs } from "../components/tabs";
import { axe } from "../test-utils";

function Harness({ onChange, panels = true }: { onChange?: (v: string) => void; panels?: boolean }) {
  const [value, setValue] = useState("one");
  return (
    <Tabs
      value={value}
      onChange={(v) => {
        setValue(v);
        onChange?.(v);
      }}
    >
      <Tab value="one" label="One" />
      <Tab value="two" label="Two" />
      <Tab value="three" label="Three" />
      {panels ? <TabPanel value="one">Panel one</TabPanel> : null}
      {panels ? <TabPanel value="two">Panel two</TabPanel> : null}
      {panels ? <TabPanel value="three">Panel three</TabPanel> : null}
    </Tabs>
  );
}

const tab = (name: string) => screen.getByRole("tab", { name });

describe("Tabs", () => {
  it("renders a horizontal tablist with one selected tab in the tab order", () => {
    render(<Harness />);
    const list = screen.getByRole("tablist");
    expect(list).toHaveAttribute("aria-orientation", "horizontal");
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    expect(tab("One")).toHaveAttribute("aria-selected", "true");
    expect(tab("Two")).toHaveAttribute("aria-selected", "false");
    // roving tabindex
    expect(tab("One")).toHaveAttribute("tabindex", "0");
    expect(tab("Two")).toHaveAttribute("tabindex", "-1");
    expect(tab("Three")).toHaveAttribute("tabindex", "-1");
  });

  it("links tabs and panels with aria-controls / aria-labelledby and only shows the selected panel", () => {
    render(<Harness />);
    for (const name of ["One", "Two", "Three"]) {
      const controls = tab(name).getAttribute("aria-controls");
      expect(controls).toBeTruthy();
      const panel = document.getElementById(controls!);
      expect(panel).toHaveAttribute("role", "tabpanel");
      expect(panel).toHaveAttribute("aria-labelledby", tab(name).id);
    }
    expect(screen.getByRole("tabpanel", { name: "One" })).toHaveTextContent("Panel one");
    // hidden panels are removed from the accessibility tree
    expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
    expect(screen.getByText("Panel two")).not.toBeVisible();
  });

  it("omits aria-controls when there is no matching panel", () => {
    render(<Harness panels={false} />);
    expect(tab("One")).not.toHaveAttribute("aria-controls");
  });

  it("Tab key lands on the selected tab only", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.tab();
    expect(tab("One")).toHaveFocus();
    await user.tab();
    // next stop is the panel (tabIndex=0), not another tab
    expect(screen.getByRole("tabpanel")).toHaveFocus();
  });

  it("clicking a tab selects it and calls onChange with its value", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await user.click(tab("Two"));
    expect(onChange).toHaveBeenCalledWith("two");
    expect(tab("Two")).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel", { name: "Two" })).toBeVisible();
  });

  it("ArrowRight / ArrowLeft move selection and focus, wrapping at the ends", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenLastCalledWith("two");
    expect(tab("Two")).toHaveFocus();
    expect(tab("Two")).toHaveAttribute("aria-selected", "true");
    expect(tab("Two")).toHaveAttribute("tabindex", "0");
    expect(tab("One")).toHaveAttribute("tabindex", "-1");

    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(onChange).toHaveBeenLastCalledWith("one"); // wrapped forward
    expect(tab("One")).toHaveFocus();

    await user.keyboard("{ArrowLeft}");
    expect(onChange).toHaveBeenLastCalledWith("three"); // wrapped backward
    expect(tab("Three")).toHaveFocus();
  });

  it("Home and End jump to the first and last tab", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await user.tab();
    await user.keyboard("{End}");
    expect(onChange).toHaveBeenLastCalledWith("three");
    expect(tab("Three")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(onChange).toHaveBeenLastCalledWith("one");
    expect(tab("One")).toHaveFocus();
  });

  it("does not fire onChange when the target is already selected", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await user.tab();
    await user.keyboard("{Home}");
    expect(onChange).not.toHaveBeenCalled();
    expect(tab("One")).toHaveFocus();
  });

  it("ignores keys that are not navigation keys", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await user.tab();
    await user.keyboard("a{Escape}x");
    expect(onChange).not.toHaveBeenCalled();
  });

  describe("axe", () => {
    it("has no violations with panels", async () => {
      const { container } = render(<Harness />);
      expect(await axe(container)).toHaveNoViolations();
    });

    it("has no violations after switching tab", async () => {
      const user = userEvent.setup();
      const { container } = render(<Harness />);
      await user.click(tab("Three"));
      expect(await axe(container)).toHaveNoViolations();
    });

    it("has no violations without panels", async () => {
      const { container } = render(<Harness panels={false} />);
      expect(await axe(container)).toHaveNoViolations();
    });
  });
});
