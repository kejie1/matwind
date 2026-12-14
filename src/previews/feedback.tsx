// Docs-only previews for the feedback group. Not part of the CLI registry.
import { Alert, AlertTitle } from "../components/alert";
import { Backdrop } from "../components/backdrop";
import { Button } from "../components/button";
import { Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from "../components/dialog";
import { Divider } from "../components/divider";
import { CircularProgress, LinearProgress, Skeleton } from "../components/progress";
import { Snackbar } from "../components/snackbar";
import { emit, type PlaygroundSpec } from "../playground";

export const previews: Record<string, PlaygroundSpec> = {
  alert: {
    file: "alert.tsx",
    defaults: { severity: "success", variant: "standard", closable: true, children: "This is a success alert." },
    controls: [
      { name: "severity", kind: "radio", options: ["error", "warning", "info", "success"] },
      { name: "variant", kind: "radio", options: ["standard", "filled", "outlined"] },
      { name: "closable", kind: "boolean" },
      { name: "children", kind: "text" },
    ],
    props: [
      ["severity", '"error" | "warning" | "info" | "success"', '"success"'],
      ["variant", '"standard" | "filled" | "outlined"', '"standard"'],
      ["onClose", "() => void", "", ["有则显示关闭钮", "shows a close button if set"]],
    ],
    code: (p) => `<Alert severity="${p.severity}" variant="${p.variant}"${p.closable ? " onClose={() => {}}" : ""}>\n  ${p.children}\n</Alert>`,
    Preview: ({ p }) => (
      <div className="w-full max-w-md">
        <Alert severity={p.severity} variant={p.variant} onClose={p.closable ? () => {} : undefined}>
          <AlertTitle>{p.severity}</AlertTitle>
          {p.children}
        </Alert>
      </div>
    ),
  },
  backdrop: {
    file: "backdrop.tsx",
    defaults: { open: false },
    controls: [{ name: "open", kind: "boolean" }],
    props: [
      ["open", "boolean", ""],
      ["onClick", "", "", ["点遮罩（通常用来关）", "click the overlay (usually to close)"]],
      ["children", "ReactNode", "", ["居中内容，例如 CircularProgress", "centered content, e.g. CircularProgress"]],
    ],
    code: () => `<Backdrop open={open} onClick={() => setOpen(false)}>\n  <CircularProgress />\n</Backdrop>`,
    Preview: ({ p, set }) => (
      <>
        <Button variant="outlined" onClick={() => set("open", true)}>
          Show backdrop
        </Button>
        <Backdrop open={p.open} onClick={() => set("open", false)}>
          <CircularProgress aria-label="Loading" />
        </Backdrop>
      </>
    ),
  },
  dialog: {
    file: "dialog.tsx · native dialog",
    defaults: { open: false },
    controls: [{ name: "open", kind: "boolean" }],
    props: [
      ["open", "boolean", ""],
      ["onClose", "() => void", "", ["Esc / 点 backdrop", "Esc / click backdrop"]],
    ],
    code: () => `<Dialog open={open} onClose={close}>\n  <DialogTitle>Title</DialogTitle>\n  <DialogContent>\n    <DialogContentText>Body</DialogContentText>\n  </DialogContent>\n</Dialog>`,
    Preview: ({ p, set }) => (
      <>
        <Button variant="contained" onClick={() => set("open", true)}>
          Open dialog
        </Button>
        <Dialog open={p.open} onClose={() => set("open", false)}>
          <DialogTitle>Use location service?</DialogTitle>
          <DialogContent>
            <DialogContentText>Let the app determine your location. Native dialog, no Emotion.</DialogContentText>
          </DialogContent>
          <Divider />
          <DialogActions>
            <Button onClick={() => set("open", false)}>Disagree</Button>
            <Button variant="contained" onClick={() => set("open", false)}>
              Agree
            </Button>
          </DialogActions>
        </Dialog>
      </>
    ),
  },
  progress: {
    file: "progress.tsx",
    defaults: { value: "40" },
    controls: [{ name: "value", kind: "text" }],
    props: [
      ["size", "number", "", ["默认 40", "default 40"]],
      ["value", "number", "", ["0–100 则为确定态，否则转圈", "0–100 = determinate, else spinning"]],
    ],
    code: (p) => `<CircularProgress />\n<CircularProgress value={${Number(p.value) || 0}} />\n<LinearProgress value={${Number(p.value) || 0}} />`,
    Preview: ({ p }) => {
      const n = Number(p.value);
      return (
        <div className="flex w-full max-w-sm items-center gap-4">
          <CircularProgress aria-label="Loading" />
          <CircularProgress aria-label="Upload progress" value={Number.isFinite(n) ? n : 40} />
          <div className="min-w-32 flex-1">
            <LinearProgress aria-label="Loading" />
            <LinearProgress aria-label="Upload progress" value={Number.isFinite(n) ? n : 40} className="mt-3" />
          </div>
        </div>
      );
    },
  },
  skeleton: {
    file: "progress.tsx",
    note: ['尺寸用 className（如 className="size-10"）。', 'Size via className (e.g. className="size-10").'],
    defaults: { variant: "text" },
    controls: [{ name: "variant", kind: "radio", options: ["text", "circular", "rectangular"] }],
    props: [["variant", '"text" | "circular" | "rectangular"', '"text"']],
    code: (p) => emit("Skeleton", { variant: p.variant }),
    Preview: ({ p }) =>
      p.variant === "circular" ? (
        <Skeleton variant="circular" className="size-10" />
      ) : p.variant === "rectangular" ? (
        <Skeleton variant="rectangular" className="h-16 w-48" />
      ) : (
        <div className="w-48">
          <Skeleton />
          <Skeleton className="mt-2 w-2/3" />
        </div>
      ),
  },
  snackbar: {
    file: "snackbar.tsx",
    defaults: { open: false, message: "Saved to drafts" },
    controls: [
      { name: "open", kind: "boolean" },
      { name: "message", kind: "text" },
    ],
    props: [
      ["open", "boolean", ""],
      ["onClose", "() => void", ""],
      ["message", "string", ""],
      ["autoHideDuration", "number", "4000"],
      ["action", "ReactNode", "", ["右侧按钮", "right-side button"]],
    ],
    code: (p) => `<Snackbar open={open} onClose={close} message="${p.message}" />`,
    Preview: ({ p, set }) => (
      <>
        <Button variant="text" onClick={() => set("open", true)}>
          Snackbar
        </Button>
        <Snackbar open={p.open} onClose={() => set("open", false)} message={p.message} />
      </>
    ),
  },
};
