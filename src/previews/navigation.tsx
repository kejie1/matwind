// Docs-only previews for the navigation group. Not part of the CLI registry.
import { useState } from "react";
import { BottomNavigation, BottomNavigationAction } from "../components/bottom-navigation";
import { Breadcrumbs, Link } from "../components/breadcrumbs";
import { Button } from "../components/button";
import { Slide } from "../components/collapse";
import { Divider } from "../components/divider";
import { Drawer } from "../components/drawer";
import { Menu } from "../components/menu";
import { MobileStepper } from "../components/mobile-stepper";
import { Pagination } from "../components/pagination";
import { Paper } from "../components/paper";
import { MenuItem, Select } from "../components/select";
import { SpeedDial, SpeedDialAction } from "../components/speed-dial";
import { Step, Stepper } from "../components/stepper";
import { Tab, TabPanel, Tabs } from "../components/tabs";
import { IconFav, IconHome, IconPerson, IconPlus } from "../docs-ui";
import { emit, type PlaygroundSpec, type PreviewProps } from "../playground";

function MenuPreview({ p: _p }: PreviewProps) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  return (
    <>
      <Button variant="outlined" onClick={(e) => setEl(el ? null : e.currentTarget)}>
        Open menu
      </Button>
      <Menu open={!!el} anchor={el} onClose={() => setEl(null)}>
        <MenuItem value="edit" onPick={() => setEl(null)}>
          Edit
        </MenuItem>
        <MenuItem value="dup" onPick={() => setEl(null)}>
          Duplicate
        </MenuItem>
        <MenuItem value="del" onPick={() => setEl(null)}>
          Delete
        </MenuItem>
      </Menu>
    </>
  );
}

export const previews: Record<string, PlaygroundSpec> = {
  "bottom-navigation": {
    file: "bottom-navigation.tsx",
    note: ["选中项主色，未选中 text.secondary。", "Selected item uses primary; unselected uses text.secondary."],
    defaults: { value: "recents" },
    controls: [{ name: "value", kind: "radio", options: ["recents", "favorites", "nearby"] }],
    props: [],
    code: (p) => `<BottomNavigation value="${p.value}" onChange={setNav}>\n  <BottomNavigationAction value="recents" label="Recents" icon={<Home />} />\n</BottomNavigation>`,
    Preview: ({ p, set }) => (
      <Paper elevation={1} className="w-full max-w-md overflow-hidden">
        <BottomNavigation value={p.value} onChange={(v) => set("value", v)}>
          <BottomNavigationAction value="recents" label="Recents" icon={<IconHome />} />
          <BottomNavigationAction value="favorites" label="Favorites" icon={<IconFav />} />
          <BottomNavigationAction value="nearby" label="Nearby" icon={<IconPerson />} />
        </BottomNavigation>
      </Paper>
    ),
  },
  breadcrumbs: {
    file: "breadcrumbs.tsx",
    note: ["子节点之间自动插入 chevron。", "Chevrons are inserted between children."],
    defaults: {},
    controls: [],
    props: [],
    code: () => `<Breadcrumbs>\n  <Link href="/">Home</Link>\n  <span>Here</span>\n</Breadcrumbs>`,
    Preview: () => (
      <Breadcrumbs>
        <Link href="/components">Home</Link>
        <Link href="/components">Catalog</Link>
        <span className="text-[var(--md-text)]">Tyres</span>
      </Breadcrumbs>
    ),
  },
  drawer: {
    file: "drawer.tsx · native dialog",
    note: ["Esc 或点 backdrop 关闭。不做 SwipeableDrawer 手势。", "Esc or backdrop closes. No SwipeableDrawer gestures."],
    defaults: { open: false, anchor: "left" },
    controls: [
      { name: "open", kind: "boolean" },
      { name: "anchor", kind: "radio", options: ["left", "right", "top", "bottom"] },
    ],
    props: [
      ["open", "boolean", ""],
      ["onClose", "() => void", ""],
      ["anchor", '"left" | "right" | "top" | "bottom"', '"left"'],
    ],
    code: (p) => `<Drawer open={open} onClose={close} anchor="${p.anchor}">…</Drawer>`,
    Preview: ({ p, set }) => (
      <>
        <Button variant="outlined" onClick={() => set("open", true)}>
          Open drawer
        </Button>
        <Drawer open={p.open} onClose={() => set("open", false)} anchor={p.anchor}>
          <div className="px-4 py-4 text-xl font-medium">Drawer</div>
          <Divider />
          <div className="px-4 py-4 text-[var(--md-text-secondary)]">Slide-in panel. Esc or backdrop closes.</div>
          <div className="px-2 py-2">
            <Button onClick={() => set("open", false)}>Close</Button>
          </div>
        </Drawer>
      </>
    ),
  },
  link: {
    file: "breadcrumbs.tsx",
    note: ["主色、默认无下划线、hover 有下划线。", "Primary color, no underline by default, underline on hover."],
    defaults: { children: "Jump to components" },
    controls: [{ name: "children", kind: "text" }],
    props: [
      ["href", "string", '"/"'],
      ["children", "ReactNode", ""],
    ],
    code: (p) => `<Link href="/components">${p.children}</Link>`,
    Preview: ({ p }) => <Link href="/components">{p.children}</Link>,
  },
  menu: {
    file: "menu.tsx",
    note: [
      "打开后方向键、Home、End、Enter 操作，Esc 关闭并把焦点还回按钮。滚动和改变窗口大小时菜单位置会跟着走。",
      "Arrow keys, Home, End, and Enter move through items. Esc closes and returns focus. The menu follows scroll and resize.",
    ],
    defaults: {},
    controls: [],
    props: [
      ["open", "boolean", ""],
      ["anchor", "HTMLElement | null", ""],
      ["onClose", "() => void", ""],
    ],
    code: () => `<Menu open={!!el} anchor={el} onClose={() => setEl(null)}>\n  <MenuItem value="edit" onPick={() => setEl(null)}>Edit</MenuItem>\n</Menu>`,
    Preview: MenuPreview,
  },
  pagination: {
    file: "pagination.tsx",
    defaults: { page: 2 },
    controls: [],
    props: [
      ["count", "number", "", ["总页数", "page count"]],
      ["page", "number", "", ["当前页，从 1", "current page, 1-based"]],
      ["onChange", "(page: number) => void", ""],
    ],
    code: (p) => emit("Pagination", { count: 5, page: p.page }),
    Preview: ({ p, set }) => <Pagination count={5} page={p.page} onChange={(n) => set("page", n)} />,
  },
  "speed-dial": {
    file: "speed-dial.tsx",
    defaults: { open: false },
    controls: [{ name: "open", kind: "boolean" }],
    props: [],
    code: () => `<SpeedDial open={open} onOpen={() => setOpen(true)} onClose={() => setOpen(false)} icon={<Plus />}>\n  <SpeedDialAction icon={<Home />} tooltipTitle="Home" />\n</SpeedDial>`,
    Preview: ({ p, set }) => (
      <div className="flex h-52 items-end">
        <SpeedDial open={p.open} onOpen={() => set("open", true)} onClose={() => set("open", false)} icon={<IconPlus />}>
          <SpeedDialAction icon={<IconHome />} tooltipTitle="Home" onClick={() => set("open", false)} />
          <SpeedDialAction icon={<IconFav />} tooltipTitle="Fav" onClick={() => set("open", false)} />
        </SpeedDial>
      </div>
    ),
  },
  stepper: {
    file: "stepper.tsx",
    defaults: { activeStep: "1" },
    controls: [{ name: "activeStep", kind: "radio", options: ["0", "1", "2"] }],
    props: [],
    code: (p) => `<Stepper activeStep={${p.activeStep}}>\n  <Step>Select</Step>\n  <Step>Create</Step>\n  <Step>Done</Step>\n</Stepper>`,
    Preview: ({ p, set }) => (
      <div className="w-full">
        <Stepper activeStep={Number(p.activeStep)}>
          <Step>Select</Step>
          <Step>Create</Step>
          <Step>Done</Step>
        </Stepper>
        <div className="mt-4 flex gap-3">
          <Button disabled={p.activeStep === "0"} onClick={() => set("activeStep", String(Number(p.activeStep) - 1))}>
            Back
          </Button>
          <Button variant="contained" disabled={p.activeStep === "2"} onClick={() => set("activeStep", String(Number(p.activeStep) + 1))}>
            Next
          </Button>
        </div>
      </div>
    ),
  },
  "mobile-stepper": {
    file: "mobile-stepper.tsx",
    defaults: { variant: "dots", activeStep: 0 },
    controls: [{ name: "variant", kind: "radio", options: ["dots", "text", "progress"] }],
    props: [
      ["steps", "number", ""],
      ["activeStep", "number", ""],
      ["variant", '"dots" | "text" | "progress"', '"dots"'],
      ["nextButton / backButton", "ReactNode", ""],
    ],
    code: (p) => emit("MobileStepper", { steps: 3, activeStep: p.activeStep, variant: p.variant }),
    Preview: ({ p, set }) => (
      <div className="w-full max-w-md">
        <MobileStepper
          steps={3}
          activeStep={p.activeStep}
          variant={p.variant}
          nextButton={
            <Button size="small" disabled={p.activeStep >= 2} onClick={() => set("activeStep", p.activeStep + 1)}>
              Next
            </Button>
          }
          backButton={
            <Button size="small" disabled={p.activeStep === 0} onClick={() => set("activeStep", p.activeStep - 1)}>
              Back
            </Button>
          }
        />
      </div>
    ),
  },
  tabs: {
    file: "tabs.tsx",
    note: [
      "方向键、Home、End 移动并选中。TabPanel 和标签用 aria-controls 连在一起。",
      "Arrow keys, Home, and End move the selection. TabPanel links with aria-controls.",
    ],
    defaults: { value: "one" },
    controls: [{ name: "value", kind: "radio", options: ["one", "two", "three"] }],
    props: [],
    code: (p) =>
      `<Tabs value="${p.value}" onChange={setTab}>\n  <Tab value="one" label="Item one" />\n  <Tab value="two" label="Item two" />\n  <Tab value="three" label="Item three" />\n  <TabPanel value="${p.value}">Panel: ${p.value}</TabPanel>\n</Tabs>`,
    Preview: ({ p, set }) => (
      <div className="w-full">
        <Tabs value={p.value} onChange={(v) => set("value", v)}>
          <Tab value="one" label="Item one" />
          <Tab value="two" label="Item two" />
          <Tab value="three" label="Item three" />
          <TabPanel value="one" className="mb-0 mt-4 text-[var(--md-text-secondary)]">
            Panel: one
          </TabPanel>
          <TabPanel value="two" className="mb-0 mt-4 text-[var(--md-text-secondary)]">
            Panel: two
          </TabPanel>
          <TabPanel value="three" className="mb-0 mt-4 text-[var(--md-text-secondary)]">
            Panel: three
          </TabPanel>
        </Tabs>
      </div>
    ),
  },
};
