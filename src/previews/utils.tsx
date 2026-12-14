// Docs-only previews for the utils group. Not part of the CLI registry.
import { useState } from "react";
import { Button } from "../components/button";
import { Collapse, Fade, Grow, Slide, Zoom } from "../components/collapse";
import { Dialog } from "../components/dialog";
import { Menu } from "../components/menu";
import { Modal } from "../components/modal";
import { Paper } from "../components/paper";
import { ClickAwayListener, Popover } from "../components/popover";
import { Typography } from "../components/typography";
import { type PlaygroundSpec, type PreviewProps } from "../playground";

function PopoverPreview({ p: _p }: PreviewProps) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  return (
    <>
      <Button variant="outlined" onClick={(e) => setEl(el ? null : e.currentTarget)}>
        Open popover
      </Button>
      <Popover open={!!el} anchor={el} onClose={() => setEl(null)}>
        <div className="px-4 py-3 text-sm">The content of the Popover.</div>
      </Popover>
    </>
  );
}

function ClickAwayPreview() {
  const [open, setOpen] = useState(false);
  return (
    <ClickAwayListener onClickAway={() => setOpen(false)}>
      <div>
        <Button variant="outlined" onClick={() => setOpen(true)}>
          Open
        </Button>
        {open ? <Paper className="mt-2 inline-block p-4">Click outside to close.</Paper> : null}
      </div>
    </ClickAwayListener>
  );
}

export const previews: Record<string, PlaygroundSpec> = {
  "click-away": {
    file: "popover.tsx · ClickAwayListener",
    defaults: {},
    controls: [],
    props: [
      ["onClickAway", "() => void", ""],
      ["children", "ReactNode", ""],
    ],
    code: () => `<ClickAwayListener onClickAway={() => setOpen(false)}>\n  <div>{children}</div>\n</ClickAwayListener>`,
    Preview: ClickAwayPreview,
  },
  modal: {
    file: "modal.tsx · native dialog, no Dialog Paper chrome",
    note: ["点 backdrop 关闭。需要标题栏/按钮用 Dialog。", "Click backdrop to close. Use Dialog if you need a title bar / buttons."],
    defaults: { open: false },
    controls: [{ name: "open", kind: "boolean" }],
    props: [
      ["open", "boolean", ""],
      ["onClose", "() => void", ""],
      ["children", "ReactNode", "", ["通常包 Paper elevation={24}", "usually wrap Paper elevation={24}"]],
    ],
    code: () => `<Modal open={open} onClose={close}>\n  <Paper elevation={24} className="p-6">…</Paper>\n</Modal>`,
    Preview: ({ p, set }) => (
      <>
        <Button variant="outlined" onClick={() => set("open", true)}>
          Open modal
        </Button>
        <Modal open={p.open} onClose={() => set("open", false)}>
          <Paper elevation={24} className="p-6">
            <Typography variant="h6" gutterBottom>
              Modal
            </Typography>
            <Typography variant="body2" color="secondary">
              Native dialog, no paper chrome from Dialog.
            </Typography>
            <Button className="mt-4" variant="contained" onClick={() => set("open", false)}>
              Close
            </Button>
          </Paper>
        </Modal>
      </>
    ),
  },
  popover: {
    file: "popover.tsx",
    note: ["Menu 是它的列表特化。", "Menu is a list-specialized Popover."],
    defaults: {},
    controls: [],
    props: [
      ["open", "boolean", ""],
      ["anchor", "HTMLElement | null", ""],
      ["onClose", "", "", ["Esc / 点外面", "Esc / click outside"]],
      ["children", "ReactNode", "", ["任意内容，锚点下方 8px", "any content, 8px below the anchor"]],
    ],
    code: () => `<Popover open={!!el} anchor={el} onClose={() => setEl(null)}>\n  <div className="px-4 py-3">Content</div>\n</Popover>`,
    Preview: PopoverPreview,
  },
  transitions: {
    file: "collapse.tsx",
    note: ["都接收 in: boolean 和 children。", "All take in: boolean and children."],
    defaults: { in: true },
    controls: [{ name: "in", kind: "boolean" }],
    propsHead: [
      ["组件", "Component"],
      ["行为", "Behavior"],
    ],
    props: [
      ["Collapse", "height 0fr → 1fr (CSS grid)", ""],
      ["Fade", "opacity", ""],
      ["Grow", "scale 0.75 → 1 + opacity", ""],
      ["Zoom", "scale 0 → 1", ""],
      ["Slide", 'direction?: "up" | "down" | "left" | "right"', ""],
    ],
    code: (p) => `<Collapse in={${p.in}}>\n  <Paper className="p-4">Collapse</Paper>\n</Collapse>`,
    Preview: ({ p, set }) => (
      <div className="w-full max-w-sm">
        <Button onClick={() => set("in", !p.in)}>{p.in ? "Hide" : "Show"}</Button>
        <div className="mt-4">
          <Collapse in={p.in}>
            <Paper className="p-4">Collapse uses CSS grid 0fr/1fr.</Paper>
          </Collapse>
          <Fade in={p.in}>
            <Paper className="mt-2 p-4">Fade</Paper>
          </Fade>
          <Grow in={p.in}>
            <Paper className="mt-2 p-4">Grow</Paper>
          </Grow>
          <Zoom in={p.in}>
            <Paper className="mt-2 inline-block p-4">Zoom</Paper>
          </Zoom>
          <div className="mt-2 overflow-hidden">
            <Slide in={p.in} direction="up">
              <Paper className="p-4">Slide up</Paper>
            </Slide>
          </div>
        </div>
      </div>
    ),
  },
};
