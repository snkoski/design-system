import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import { useLayoutEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { createPortal } from "react-dom";
import { expect, fn, waitFor } from "storybook/test";
import { Button } from "@/components/Button";
import { Checkbox } from "@/components/Checkbox";
import { CheckboxGroup } from "@/components/CheckboxGroup";
import { Chip, ChipGroup } from "@/components/ChipGroup";
import { DatePicker } from "@/components/DatePicker";
import { ErrorSummary } from "@/components/ErrorSummary/ErrorSummary";
import type { ErrorSummaryHandle, ErrorSummaryItem } from "@/components/ErrorSummary/ErrorSummary";
import errorSummaryCss from "@/components/ErrorSummary/error-summary.css?inline";
import { FileInput } from "@/components/FileInput";
import { Input } from "@/components/Input";
import { NativeSelect } from "@/components/NativeSelect";
import { NumberField } from "@/components/NumberField";
import { Radio, RadioGroup } from "@/components/RadioGroup";
import { Rating } from "@/components/Rating";
import { RatingSlider } from "@/components/RatingSlider";
import { Segment, SegmentedControl } from "@/components/SegmentedControl";
import { Switch } from "@/components/Switch";
import { TextArea } from "@/components/TextArea";

/** The px value of a length token, measured in the browser. Pass a parent to see its `data-pointer`. */
function measure(token: string, parent: HTMLElement) {
  const probe = document.createElement("div");
  probe.style.height = `var(${token})`;
  parent.append(probe);
  const height = probe.getBoundingClientRect().height;
  probe.remove();
  return height;
}

/** A color token as the browser computes it, from a probe inside `parent` so its theme applies */
function tokenColor(token: string, parent: HTMLElement) {
  const probe = document.createElement("span");
  probe.style.color = `var(${token})`;
  parent.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

const NAME: ErrorSummaryItem = { id: "full-name", message: "Enter your full name." };
const EMAIL: ErrorSummaryItem = { id: "email", message: "Enter an email address like name@example.com." };
const CONTACT: ErrorSummaryItem = { id: "contact", message: "Choose how we should contact you." };

/** The fields the default items link to */
function Fields() {
  return (
    <div className="grid gap-6">
      <Input label="Full name" id="full-name" />
      <Input label="Email" id="email" type="email" />
      <RadioGroup label="How should we contact you?" id="contact">
        <Radio value="email">Email</Radio>
        <Radio value="phone">Phone</Radio>
      </RadioGroup>
    </div>
  );
}

// A realistic form width. (Defined outside meta: written inline, its context argument breaks Storybook's
// inference of the story args.)
const realisticWidth: Decorator = (Story, { parameters }) =>
  parameters.layout === "fullscreen" ? <Story /> : <div className="w-96"><Story /></div>;

const meta = {
  title: "Components/Error summary",
  component: ErrorSummary,
  args: {
    items: [NAME, EMAIL, CONTACT],
    heading: "There was a problem",
    headingLevel: 2,
    // Storybook's docs page shows every story at once: none of them takes focus by itself there
    focusOnAppear: false,
    onFocus: fn(),
  },
  argTypes: {
    headingLevel: { control: "inline-radio", options: [2, 3, 4, 5, 6] },
    ref: { control: false },
  },
  decorators: [realisticWidth],
} satisfies Meta<typeof ErrorSummary>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Change any prop in the Controls panel. Its links reach the fields below it. */
export const Playground: Story = {
  render: (args) => (
    <div className="grid gap-8">
      <ErrorSummary {...args} />
      <Fields />
    </div>
  ),
};

/** Two errors, a message that wraps, and a heading of its own, each at `h3` under its label. */
export const States: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="grid gap-8 p-8 sm:grid-cols-3">
      <StateColumns />
    </div>
  ),
};

function StateColumns() {
  return (
    <>
      <section className="grid content-start gap-4">
        <h2 className="text-label">Two errors</h2>
        <ErrorSummary items={[NAME, EMAIL]} headingLevel={3} focusOnAppear={false} />
      </section>
      <section className="grid content-start gap-4">
        <h2 className="text-label">A message that wraps</h2>
        <ErrorSummary
          items={[
            { id: "cover-note", message: "Enter a cover note of 500 characters or fewer. Yours is 612 characters." },
            NAME,
          ]}
          headingLevel={3}
          focusOnAppear={false}
        />
      </section>
      <section className="grid content-start gap-4">
        <h2 className="text-label">Its own heading</h2>
        <ErrorSummary items={[NAME, EMAIL, CONTACT]} heading="Check your details" headingLevel={3} focusOnAppear={false} />
      </section>
    </>
  );
}

/**
 * A form that checks itself when sent, the way `docs/brand/forms.md` asks: the summary keeps the errors from the last
 * submit, while the errors next to each field re-check as they change. The page calls `focus()` on every failed
 * submit, and the summary moves focus to its heading, or with one error to that field.
 */
function DetailsForm({ fields = "all" }: { fields?: "all" | "name" }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [contact, setContact] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [items, setItems] = useState<ErrorSummaryItem[]>([]);
  const [saved, setSaved] = useState(false);
  const summary = useRef<ErrorSummaryHandle>(null);

  const check = (): ErrorSummaryItem[] => {
    const found: ErrorSummaryItem[] = [];
    if (!name.trim()) found.push(NAME);
    if (fields === "all" && !/^\S+@\S+\.\S+$/.test(email)) found.push(EMAIL);
    if (fields === "all" && !contact) found.push(CONTACT);
    return found;
  };
  const errorFor = (id: string) => (sent ? check().find((item) => item.id === id)?.message : undefined);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = check();
    setSent(true);
    setItems(found);
    setSaved(found.length === 0);
    summary.current?.focus();
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-6">
      <ErrorSummary ref={summary} items={items} />
      <Input label="Full name" id="full-name" value={name} onValueChange={setName} invalid={!!errorFor("full-name")} error={errorFor("full-name")} required />
      {fields === "all" && (
        <>
          <Input
            label="Email"
            id="email"
            type="email"
            value={email}
            onValueChange={setEmail}
            invalid={!!errorFor("email")}
            error={errorFor("email")}
          />
          <RadioGroup
            label="How should we contact you?"
            id="contact"
            value={contact}
            onValueChange={setContact}
            invalid={!!errorFor("contact")}
            error={errorFor("contact")}
          >
            <Radio value="email">Email</Radio>
            <Radio value="phone">Phone</Radio>
          </RadioGroup>
        </>
      )}
      <div>
        <Button type="submit">Save details</Button>
      </div>
      {saved && <p role="status">Details saved.</p>}
    </form>
  );
}

/** One error: no summary shows, and that field takes focus instead. */
export const OneError: Story = {
  render: () => <DetailsForm fields="name" />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Save details" }));
    await waitFor(() => expect(canvas.getByRole("textbox", { name: /Full name/ })).toHaveFocus());
    await expect(canvas.queryByRole("heading", { name: "There was a problem" })).toBeNull();
  },
};

/**
 * Try it: press "Save details" with nothing filled in, and the summary appears and takes focus. Fill in a field, and its
 * own error clears while the summary stays as it was until you send again. With one error left, no summary shows, and
 * that field takes focus.
 */
export const InAForm: Story = {
  render: () => <DetailsForm />,
};

/**
 * InAForm's checks: sending with errors shows the summary and focuses it; the errors next to the fields re-check as
 * they change while the summary stays as it was; sending again focuses it with what's left; with one error left, that
 * field takes focus.
 * Hidden from the sidebar and the docs page (`!dev`, `!autodocs`): a play function runs as soon as a story opens,
 * and this one moves the page. `pnpm test` still runs it.
 */
export const InAFormTest: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => <DetailsForm />,
  play: async ({ canvas, userEvent }) => {
    const save = canvas.getByRole("button", { name: "Save details" });
    const links = () => canvas.queryAllByRole("link").map((link) => link.textContent);

    await userEvent.click(save);
    await waitFor(() => expect(canvas.getByRole("heading", { name: "There was a problem" })).toHaveFocus());
    await expect(links()).toEqual([NAME.message, EMAIL.message, CONTACT.message]);

    // Fixing a field clears its own error at once, but the summary keeps what the last submit found
    await userEvent.type(canvas.getByRole("textbox", { name: /Full name/ }), "Ada Lovelace");
    await expect(canvas.getByRole("textbox", { name: /Full name/ })).not.toHaveAttribute("aria-invalid", "true");
    await expect(links()).toEqual([NAME.message, EMAIL.message, CONTACT.message]);

    await userEvent.click(save);
    await waitFor(() => expect(canvas.getByRole("heading", { name: "There was a problem" })).toHaveFocus());
    await expect(links()).toEqual([EMAIL.message, CONTACT.message]);

    await userEvent.type(canvas.getByRole("textbox", { name: /Email/ }), "ada@example.com");
    await userEvent.click(save);
    await waitFor(() => expect(canvas.getByRole("radio", { name: "Email" })).toHaveFocus());
    await expect(canvas.queryByRole("heading", { name: "There was a problem" })).toBeNull();
  },
};

/** Every form control, and what a link to each focuses */
const EVERY_FIELD: { item: ErrorSummaryItem; field: ReactNode; target: (canvas: HTMLElement) => HTMLElement | null }[] = [
  { item: { id: "f-input", message: "Enter your full name." }, field: <Input label="Full name" id="f-input" />, target: (c) => c.querySelector("#f-input") },
  { item: { id: "f-textarea", message: "Enter a cover note." }, field: <TextArea label="Cover note" id="f-textarea" />, target: (c) => c.querySelector("#f-textarea") },
  {
    item: { id: "f-select", message: "Choose a country." },
    field: <NativeSelect label="Country" id="f-select" placeholder="Choose a country" options={[{ value: "ca", label: "Canada" }]} />,
    target: (c) => c.querySelector("#f-select"),
  },
  { item: { id: "f-number", message: "Enter a salary." }, field: <NumberField label="Salary" id="f-number" />, target: (c) => c.querySelector("#f-number") },
  { item: { id: "f-date", message: "Enter a start date." }, field: <DatePicker label="Start date" id="f-date" />, target: (c) => c.querySelector("#f-date") },
  { item: { id: "f-file", message: "Choose a résumé." }, field: <FileInput label="Résumé" id="f-file" />, target: (c) => c.querySelector("#f-file") },
  { item: { id: "f-slider", message: "Rate how well it fits." }, field: <RatingSlider label="Fit" id="f-slider" />, target: (c) => c.querySelector("#f-slider") },
  {
    item: { id: "f-checkbox", message: "Agree to the terms." },
    field: <Checkbox id="f-checkbox">I agree to the terms</Checkbox>,
    target: (c) => c.querySelector("#f-checkbox")?.previousElementSibling as HTMLElement | null,
  },
  {
    item: { id: "f-switch", message: "Turn on email alerts." },
    field: <Switch id="f-switch">Email alerts</Switch>,
    target: (c) => c.querySelector("#f-switch")?.previousElementSibling as HTMLElement | null,
  },
  {
    item: { id: "f-checkboxes", message: "Choose a service." },
    field: (
      <CheckboxGroup label="Services" id="f-checkboxes">
        <Checkbox value="design">Design</Checkbox>
        <Checkbox value="build">Build</Checkbox>
      </CheckboxGroup>
    ),
    target: (c) => c.querySelector('#f-checkboxes [role="checkbox"]'),
  },
  {
    item: { id: "f-radios", message: "Choose a plan." },
    field: (
      <RadioGroup label="Plan" id="f-radios" defaultValue="team">
        <Radio value="free">Free</Radio>
        <Radio value="team">Team</Radio>
      </RadioGroup>
    ),
    target: (c) => c.querySelector('#f-radios [role="radio"][aria-checked="true"]'),
  },
  {
    item: { id: "f-segments", message: "Choose a billing period." },
    field: (
      <SegmentedControl label="Billing" id="f-segments">
        <Segment value="monthly">Monthly</Segment>
        <Segment value="yearly">Yearly</Segment>
      </SegmentedControl>
    ),
    target: (c) => c.querySelector('#f-segments [role="radio"]'),
  },
  {
    item: { id: "f-chips", message: "Choose a skill." },
    field: (
      <ChipGroup label="Skills" id="f-chips">
        <Chip value="css">CSS</Chip>
        <Chip value="react">React</Chip>
      </ChipGroup>
    ),
    target: (c) => c.querySelector('#f-chips [role="checkbox"]'),
  },
  { item: { id: "f-rating", message: "Choose a rating." }, field: <Rating label="Interest" id="f-rating" defaultValue={3} />, target: (c) => c.querySelector('#f-rating [aria-checked="true"]') },
];

/**
 * Try it: a link to every form control, in a scrolling box with a sticky header. Each link scrolls its field's label to
 * just below the header, which the box's `scroll-padding-top` leaves room for, and focuses its control.
 */
export const LinksToEveryField: Story = {
  render: () => <EveryField />,
};

/** Every form control in a scrolling box with a sticky header, and the summary linking to each */
function EveryField() {
  return (
    <div data-scroll-box="" className="h-[32rem] overflow-auto" style={{ scrollPaddingTop: "4rem" }}>
      <div data-header="" className="sticky top-0 z-10 h-16" style={{ background: "var(--bg)", borderBottom: "1px solid var(--border)" }} />
      <div className="grid gap-8 py-4">
        <ErrorSummary items={EVERY_FIELD.map(({ item }) => item)} focusOnAppear={false} />
        {EVERY_FIELD.map(({ item, field }) => (
          <div key={item.id}>{field}</div>
        ))}
        {/* Room for the last field to scroll up to the header */}
        <div className="h-[32rem]" />
      </div>
    </div>
  );
}

/**
 * LinksToEveryField's checks: each link focuses its control and puts its field's top just below the header, with a
 * mouse, on touch, and with smooth scrolling.
 * Hidden from the sidebar and the docs page (`!dev`, `!autodocs`): a play function runs as soon as a story opens,
 * and this one moves the page. `pnpm test` still runs it.
 */
export const LinksToEveryFieldTest: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => <EveryField />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const header = canvasElement.querySelector<HTMLElement>("[data-header]")!;
    const check = async () => {
      for (const { item, target } of EVERY_FIELD) {
        await userEvent.click(canvas.getByRole("link", { name: item.message }));
        const expected = target(canvasElement);
        await expect(expected).not.toBeNull();
        await expect(document.activeElement).toBe(expected);
        const field = document.getElementById(item.id)!.closest(".text-field, .choice-group, .choice")!;
        const gap = field.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
        await expect(Math.abs(gap)).toBeLessThanOrEqual(2);
      }
    };
    await check();
    canvasElement.dataset.pointer = "coarse";
    try {
      await check();
    } finally {
      delete canvasElement.dataset.pointer;
    }
    // A page with smooth scrolling: the scrolls must still land the field's top below the header
    const box = canvasElement.querySelector<HTMLElement>("[data-scroll-box]")!;
    box.style.scrollBehavior = "smooth";
    try {
      await check();
    } finally {
      box.style.scrollBehavior = "";
    }
  },
};

/**
 * Try it: press Tab to reach a link in the summary. Half a second later the summary loses all but one error, as when a
 * server re-checks the form, and the one field left takes focus, rather than focus dropping to the page.
 */
export const HandOff: Story = {
  render: () => <HandOffDemo />,
};

/**
 * HandOff's check: with focus on a link, the summary dropping to one error moves focus to that field.
 * Hidden from the sidebar and the docs page (`!dev`, `!autodocs`): a play function runs as soon as a story opens,
 * and this one moves the page. `pnpm test` still runs it.
 */
export const HandOffTest: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => <HandOffDemo />,
  play: async ({ canvas }) => {
    canvas.getByRole("link", { name: NAME.message }).focus();
    await waitFor(() => expect(canvas.getByRole("textbox", { name: "Email" })).toHaveFocus(), { timeout: 3000 });
    await expect(canvas.queryByRole("heading", { name: "There was a problem" })).toBeNull();
  },
};

function HandOffDemo() {
  const [items, setItems] = useState([NAME, EMAIL]);
  const started = useRef(false);
  return (
    <div className="grid gap-8">
      <ErrorSummary
        items={items}
        focusOnAppear={false}
        onFocus={() => {
          if (started.current) return;
          started.current = true;
          setTimeout(() => setItems([EMAIL]), 500);
        }}
      />
      <Fields />
    </div>
  );
}

/** Each link is at least `--target-min` tall, a wrapped one too: 24px with a mouse, 44px on touch. Neighbors touch. */
export const HitArea: Story = {
  args: {
    items: [NAME, { id: "cover-note", message: "Enter a cover note of 500 characters or fewer. Yours is 612 characters." }, EMAIL],
  },
  play: async ({ canvas, canvasElement }) => {
    // Measure in Geist, not the fallback font shown until it loads (font-display: swap)
    await document.fonts.ready;
    const check = async (floor: number) => {
      const targetMin = measure("--target-min", canvasElement);
      await expect(targetMin).toBeGreaterThanOrEqual(floor);
      for (const link of canvas.getAllByRole("link")) {
        const box = link.getBoundingClientRect();
        await expect(box.height).toBeGreaterThanOrEqual(targetMin - 0.5);
        // The whole box is the link, top to bottom
        const x = box.left + 4;
        await expect(document.elementFromPoint(x, box.top + 1)).toBe(link);
        await expect(document.elementFromPoint(x, box.bottom - 1)).toBe(link);
      }
      // Neighboring links touch: no strip between them that belongs to neither
      const boxes = canvas.getAllByRole("link").map((link) => link.getBoundingClientRect());
      for (let i = 1; i < boxes.length; i++) {
        await expect(Math.abs(boxes[i]!.top - boxes[i - 1]!.bottom)).toBeLessThanOrEqual(0.5);
      }
    };
    await check(24);
    canvasElement.dataset.pointer = "coarse";
    try {
      await check(44);
    } finally {
      delete canvasElement.dataset.pointer;
    }
  },
};

/** The list keeps its bullets and its own indent, and no browser margin, in a shadow root with only the component's CSS. */
export const WithoutCssReset: Story = {
  render: () => <ShadowSummary />,
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector("[data-shadow-host]");
    await waitFor(() => expect(host?.shadowRoot?.querySelector("ul")).toBeInstanceOf(HTMLUListElement));
    const root = host!.shadowRoot!;
    const list = getComputedStyle(root.querySelector("ul")!);
    await expect([list.marginTop, list.marginBottom, list.paddingTop, list.paddingBottom]).toEqual(["0px", "0px", "0px", "0px"]);
    await expect(parseFloat(list.paddingLeft)).toBeCloseTo(measure("--space-5", canvasElement), 1);
    await expect(list.listStyleType).toBe("disc");
    const heading = getComputedStyle(root.querySelector("h2")!);
    await expect([heading.marginTop, heading.marginBottom]).toEqual(["0px", "0px"]);
  },
};

function ShadowSummary() {
  const host = useRef<HTMLDivElement>(null);
  const [root, setRoot] = useState<ShadowRoot | null>(null);
  // A layout effect, so the shadow root and its summary are there before the play function starts
  useLayoutEffect(() => {
    const element = host.current;
    if (element) setRoot(element.shadowRoot ?? element.attachShadow({ mode: "open" }));
  }, []);
  return (
    <div ref={host} data-shadow-host="">
      {root &&
        createPortal(
          <>
            <style>{errorSummaryCss}</style>
            <ErrorSummary items={[NAME, EMAIL]} focusOnAppear={false} />
          </>,
          root,
        )}
    </div>
  );
}

/** Every state in all three themes at once. Chromatic snapshots this one. */
export const AllThemes: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="grid">
      {(["light", "dark", "hotdog"] as const).map((theme) => (
        <section key={theme} data-theme={theme} className="grid gap-4 p-8" style={{ background: "var(--bg)", color: "var(--ink)" }}>
          <h2 className="text-label">{theme === "hotdog" ? "Hot dog" : theme}</h2>
          <div className="grid gap-8 sm:grid-cols-2">
            <ErrorSummary items={[NAME, EMAIL, CONTACT]} headingLevel={3} focusOnAppear={false} />
            <ErrorSummary
              items={[{ id: "cover-note", message: "Enter a cover note of 500 characters or fewer. Yours is 612 characters." }, NAME]}
              heading="Check your details"
              headingLevel={3}
              focusOnAppear={false}
            />
          </div>
        </section>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const section of canvasElement.querySelectorAll<HTMLElement>("section[data-theme]")) {
      const danger = tokenColor("--danger", section);
      for (const box of section.querySelectorAll<HTMLElement>(".error-summary")) {
        const style = getComputedStyle(box);
        // The danger edge all round, and the icon in danger too
        await expect([style.borderTopColor, style.borderRightColor, style.borderBottomColor, style.borderLeftColor]).toEqual([danger, danger, danger, danger]);
        await expect(getComputedStyle(box.querySelector(".error-summary__icon")!).color).toBe(danger);
        // The hard shadow in hot dog only
        await expect(style.boxShadow === "none").toBe(section.dataset.theme !== "hotdog");
        // Rounded corners on the heading and links, which their focus rings follow
        const corner = measure("--radius-xs", section);
        await expect(corner).toBeGreaterThan(0);
        for (const part of box.querySelectorAll<HTMLElement>(".error-summary__heading, .error-summary__link")) {
          await expect(parseFloat(getComputedStyle(part).borderTopLeftRadius)).toBeCloseTo(corner, 1);
        }
      }
    }
  },
};
