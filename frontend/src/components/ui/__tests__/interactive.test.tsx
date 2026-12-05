import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "@/test/axe";
import { Accordion } from "../Accordion";
import { Dialog } from "../Dialog";
import { Tabs } from "../Tabs";

const ITEMS = [
  { id: "a", title: "Birinci sual?", content: <p>Birinci cavab.</p> },
  { id: "b", title: "İkinci sual?", content: <p>İkinci cavab.</p> },
];

describe("Accordion", () => {
  it("toggles panels independently with aria-expanded", async () => {
    const user = userEvent.setup();
    render(<Accordion items={ITEMS} />);
    const first = screen.getByRole("button", { name: "Birinci sual?" });
    const second = screen.getByRole("button", { name: "İkinci sual?" });
    expect(first).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Birinci cavab.")).not.toBeVisible();

    await user.click(first);
    await user.click(second);
    expect(first).toHaveAttribute("aria-expanded", "true");
    expect(second).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("region", { name: "Birinci sual?" })).toBeVisible();

    await user.click(first);
    expect(first).toHaveAttribute("aria-expanded", "false");
  });

  it("buttons sit inside headings and control their panels", () => {
    render(<Accordion items={ITEMS} headingLevel={3} />);
    const button = screen.getByRole("button", { name: "Birinci sual?" });
    expect(button.closest("h3")).not.toBeNull();
    expect(document.getElementById(button.getAttribute("aria-controls")!)).not.toBeNull();
  });

  it("has no axe violations", async () => {
    const { container } = render(<Accordion items={ITEMS} />);
    await expectNoAxeViolations(container);
  });
});

describe("Tabs", () => {
  const tabs = [
    { id: "one", label: "Fəaliyyətlər", content: <p>Panel 1</p> },
    { id: "two", label: "Üzv hekayələri", content: <p>Panel 2</p> },
    { id: "three", label: "Üçüncü", content: <p>Panel 3</p> },
  ];

  it("supports arrow keys, Home/End and roving tabindex", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Tabs items={tabs} label="Hekayələr" onChange={onChange} />);
    const [one, two, three] = screen.getAllByRole("tab");
    expect(screen.getByRole("tablist", { name: "Hekayələr" })).toBeInTheDocument();
    expect(one).toHaveAttribute("aria-selected", "true");
    expect(two).toHaveAttribute("tabindex", "-1");

    one!.focus();
    await user.keyboard("{ArrowRight}");
    expect(two).toHaveAttribute("aria-selected", "true");
    expect(two).toHaveFocus();
    expect(screen.getByRole("tabpanel", { name: "Üzv hekayələri" })).toHaveTextContent("Panel 2");

    await user.keyboard("{End}");
    expect(three).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(one).toHaveFocus(); // wraps
    await user.keyboard("{ArrowLeft}");
    expect(three).toHaveFocus(); // wraps back
    await user.keyboard("{Home}");
    expect(one).toHaveFocus();
    expect(onChange).toHaveBeenLastCalledWith("one");
  });

  it("hides inactive panels", () => {
    render(<Tabs items={tabs} label="Hekayələr" defaultTabId="two" />);
    expect(screen.getByText("Panel 1")).not.toBeVisible();
    expect(screen.getByText("Panel 2")).toBeVisible();
  });

  it("has no axe violations", async () => {
    const { container } = render(<Tabs items={tabs} label="Hekayələr" />);
    await expectNoAxeViolations(container);
  });
});

describe("Dialog", () => {
  function Harness({ onClose }: { onClose?: () => void }) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          Aç
        </button>
        <Dialog
          open={open}
          onClose={() => {
            setOpen(false);
            onClose?.();
          }}
          title="Nümunə dialoq"
          closeLabel="Bağla"
        >
          <p>Məzmun</p>
        </Dialog>
      </>
    );
  }

  it("opens as a named modal and closes with the close button, returning focus", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const trigger = screen.getByRole("button", { name: "Aç" });
    await user.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Nümunə dialoq" });
    expect(dialog).toHaveAttribute("open");

    await user.click(screen.getByRole("button", { name: "Bağla" }));
    expect(dialog).not.toHaveAttribute("open");
    expect(trigger).toHaveFocus();
  });

  it("Esc (the native cancel event) closes it", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    await user.click(screen.getByRole("button", { name: "Aç" }));
    const dialog = screen.getByRole("dialog", { name: "Nümunə dialoq" });
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    expect(onClose).toHaveBeenCalledOnce();
    expect(dialog).not.toHaveAttribute("open");
  });

  it("has no axe violations when open", async () => {
    const user = userEvent.setup();
    const { container } = render(<Harness />);
    await user.click(screen.getByRole("button", { name: "Aç" }));
    await expectNoAxeViolations(container);
  });
});
