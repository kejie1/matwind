import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from "../components/dialog";
import { Drawer } from "../components/drawer";
import { Modal } from "../components/modal";
import { axe } from "../test-utils";

type Kind = "dialog" | "modal" | "drawer";

function Body({ close }: { close: () => void }) {
  return (
    <>
      <DialogTitle>Use location service?</DialogTitle>
      <DialogContent>
        <DialogContentText>Let the app determine your location.</DialogContentText>
      </DialogContent>
      <DialogActions>
        <button type="button" onClick={close}>
          Disagree
        </button>
        <button type="button" onClick={close}>
          Agree
        </button>
      </DialogActions>
    </>
  );
}

function Harness({ kind, onClose, initialOpen = false }: { kind: Kind; onClose?: () => void; initialOpen?: boolean }) {
  const [open, setOpen] = useState(initialOpen);
  const close = () => {
    onClose?.();
    setOpen(false);
  };
  const body: ReactNode = <Body close={close} />;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open
      </button>
      <button type="button">Outside</button>
      {kind === "dialog" ? (
        <Dialog open={open} onClose={close}>
          {body}
        </Dialog>
      ) : kind === "modal" ? (
        <Modal open={open} onClose={close} aria-labelledby="modal-title">
          <h2 id="modal-title">Use location service?</h2>
          <button type="button" onClick={close}>
            Disagree
          </button>
          <button type="button" onClick={close}>
            Agree
          </button>
        </Modal>
      ) : (
        <Drawer open={open} onClose={close} aria-label="Navigation">
          <nav aria-label="Drawer links">
            <button type="button" onClick={close}>
              Disagree
            </button>
            <button type="button" onClick={close}>
              Agree
            </button>
          </nav>
        </Drawer>
      )}
    </>
  );
}

const dialogEl = () => document.querySelector("dialog") as HTMLDialogElement;

async function openIt(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Open" }));
  await waitFor(() => expect(dialogEl().open).toBe(true));
}

describe.each<Kind>(["dialog", "modal", "drawer"])("%s (native <dialog>)", (kind) => {
  it("stays closed (no open attribute, not exposed as a dialog) until open", () => {
    render(<Harness kind={kind} />);
    expect(dialogEl()).not.toHaveAttribute("open");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("opens modally and moves focus to the first focusable element inside", async () => {
    const user = userEvent.setup();
    render(<Harness kind={kind} />);
    await openIt(user);
    expect(screen.getByRole("dialog")).toBe(dialogEl());
    expect(screen.getByRole("button", { name: "Disagree" })).toHaveFocus();
  });

  it("Escape closes it, calls onClose and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Harness kind={kind} onClose={onClose} />);
    await openIt(user);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(dialogEl().open).toBe(false);
    expect(screen.getByRole("button", { name: "Open" })).toHaveFocus();
  });

  it("an action inside closes it and focus goes back to the trigger", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Harness kind={kind} onClose={onClose} />);
    await openIt(user);
    await user.click(screen.getByRole("button", { name: "Agree" }));
    await waitFor(() => expect(dialogEl().open).toBe(false));
    expect(onClose).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Open" })).toHaveFocus();
  });

  it("clicking the backdrop (the <dialog> itself) closes; clicking inside the paper does not", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Harness kind={kind} onClose={onClose} />);
    await openIt(user);
    await user.click(screen.getByRole("button", { name: "Disagree" }).parentElement!);
    expect(onClose).not.toHaveBeenCalled();
    expect(dialogEl().open).toBe(true);
    await user.click(dialogEl());
    await waitFor(() => expect(dialogEl().open).toBe(false));
    expect(onClose).toHaveBeenCalled();
  });

  it("re-opens after closing", async () => {
    const user = userEvent.setup();
    render(<Harness kind={kind} />);
    await openIt(user);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(dialogEl().open).toBe(false));
    await openIt(user);
    expect(screen.getByRole("button", { name: "Disagree" })).toHaveFocus();
  });

  it("forwards its ref to the <dialog> element", () => {
    const ref = { current: null as HTMLDialogElement | null };
    if (kind === "dialog") render(<Dialog ref={ref} open={false} onClose={() => {}}>x</Dialog>);
    else if (kind === "modal") render(<Modal ref={ref} open={false} onClose={() => {}}>x</Modal>);
    else render(<Drawer ref={ref} open={false} onClose={() => {}}>x</Drawer>);
    expect(ref.current).toBeInstanceOf(HTMLDialogElement);
  });

  describe("axe", () => {
    it("closed", async () => {
      const { container } = render(<Harness kind={kind} />);
      expect(await axe(container)).toHaveNoViolations();
    });
    it("open", async () => {
      const user = userEvent.setup();
      const { container } = render(<Harness kind={kind} />);
      await openIt(user);
      expect(await axe(container)).toHaveNoViolations();
    });
  });
});

describe("Dialog naming", () => {
  it("is labelled by its DialogTitle", async () => {
    render(<Harness kind="dialog" initialOpen />);
    await waitFor(() => expect(dialogEl().open).toBe(true));
    expect(screen.getByRole("dialog", { name: "Use location service?" })).toBeInTheDocument();
  });

  it("has no dangling aria-labelledby without a DialogTitle, and accepts aria-label", async () => {
    render(
      <Dialog open onClose={() => {}} aria-label="Confirm">
        <DialogContent>Body</DialogContent>
      </Dialog>,
    );
    await waitFor(() => expect(dialogEl().open).toBe(true));
    expect(dialogEl()).not.toHaveAttribute("aria-labelledby");
    expect(screen.getByRole("dialog", { name: "Confirm" })).toBeInTheDocument();
  });

  it("Drawer applies the anchor class", () => {
    render(
      <Drawer open={false} onClose={() => {}} anchor="right">
        x
      </Drawer>,
    );
    expect(dialogEl()).toHaveClass("md-drawer", "md-drawer-right");
  });
});
