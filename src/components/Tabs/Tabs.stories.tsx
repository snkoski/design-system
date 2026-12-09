import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { expect, fn, waitFor } from "storybook/test";
import { Badge } from "@/components/Badge";
import { Tab } from "@/components/Tabs/Tab";
import { TabList } from "@/components/Tabs/TabList";
import { TabPanel } from "@/components/Tabs/TabPanel";
import { Tabs } from "@/components/Tabs/Tabs";
import tabsCss from "@/components/Tabs/tabs.css?inline";

/** The px value of a length token, measured in the browser. Pass a parent to see its `data-pointer`. */
function measure(token: string, parent: HTMLElement) {
  const probe = document.createElement("div");
  probe.style.height = `var(${token})`;
  parent.append(probe);
  const height = probe.getBoundingClientRect().height;
  probe.remove();
  return height;
}

const SECTIONS = [
  { value: "overview", label: "Overview", words: "Senior product designer at a 40-person team. Applied Nov 12, 2026." },
  { value: "notes", label: "Notes", words: "Call with the hiring manager on Friday at 2 pm. Ask about the design team's size." },
  { value: "files", label: "Files", words: "Resume and cover letter, both sent with the application." },
];

/** A job application's tabs and panels, as children of a Tabs */
function Sections({ disabled = [], count }: { disabled?: string[]; count?: number }) {
  return (
    <>
      <TabList aria-label="Application">
        {SECTIONS.map(({ value, label }) => (
          <Tab key={value} value={value} disabled={disabled.includes(value)}>
            {label}
            {value === "notes" && count !== undefined && <> <Badge>{count}</Badge></>}
          </Tab>
        ))}
      </TabList>
      {SECTIONS.map(({ value, words }) => (
        <TabPanel key={value} value={value}>
          {words}
        </TabPanel>
      ))}
    </>
  );
}

/**
 * Centers the story side to side but keeps it at the top of the canvas, so a taller panel grows the page downward and
 * the tabs stay put. AllThemes fills the screen, so it's left as it is.
 */
const topCentered: Decorator = (Story, { parameters }) =>
  parameters.layout === "fullscreen" ? (
    <Story />
  ) : (
    <div className="flex justify-center pt-8">
      <Story />
    </div>
  );

const meta = {
  title: "Components/Tabs",
  component: Tabs,
  // Padded rather than centered, which would move the tabs when a taller panel shows: topCentered centers it side to side
  parameters: { layout: "padded" },
  decorators: [topCentered],
  args: {
    children: <Sections />,
    defaultValue: "overview",
    onValueChange: fn(),
  },
  argTypes: {
    ref: { control: false },
    children: { control: false },
    value: { control: false },
    onValueChange: { control: false },
    defaultValue: { control: "inline-radio", options: SECTIONS.map(({ value }) => value) },
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Pick a tab, or Tab to the row and use the arrow keys. Change which tab starts selected in the Controls panel. */
export const Playground: Story = {
  render: (args) => (
    <div className="w-lg max-w-full">
      {/* Keyed on defaultValue, so changing it in the Controls panel starts the tabs again */}
      <Tabs key={args.defaultValue} {...args} />
    </div>
  ),
};

/** Selected, not selected, and disabled, and a selected tab that's disabled, which stays the row's Tab stop. */
export const States: Story = {
  render: () => (
    <div className="grid w-lg max-w-full gap-8">
      <Tabs defaultValue="overview">
        <Sections disabled={["files"]} />
      </Tabs>
      <Tabs defaultValue="notes">
        <Sections disabled={["notes"]} />
      </Tabs>
    </div>
  ),
};

/** A disabled tab: dimmed, reachable with the arrow keys, and announced as unavailable, but never selected. */
export const Disabled: Story = {
  render: () => (
    <div className="w-lg max-w-full">
      <Tabs defaultValue="overview">
        <Sections disabled={["files"]} />
      </Tabs>
    </div>
  ),
};

/** A count in a tab, with a Badge. It's read as part of the tab's name: "Notes 3". */
export const WithBadge: Story = {
  render: () => (
    <div className="w-lg max-w-full">
      <Tabs defaultValue="notes">
        <Sections count={3} />
      </Tabs>
    </div>
  ),
};

/**
 * WithBadge's check: every tab's words sit on the same line, also in hot dog, where the Badge's thick edge makes it
 * taller than a line of text.
 * Hidden from the sidebar and the docs page (`!dev`, `!autodocs`): it switches the page to hot dog while it checks.
 * `pnpm test` still runs it.
 */
export const WithBadgeTest: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => (
    <div className="w-lg max-w-full">
      <Tabs defaultValue="notes">
        <Sections count={3} />
      </Tabs>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const wordTops = () =>
      [...canvasElement.querySelectorAll(".tabs__label")].map((label) => {
        const range = document.createRange();
        range.selectNodeContents(label.firstChild!);
        return range.getBoundingClientRect().top;
      });
    for (const theme of [undefined, "hotdog"]) {
      if (theme) canvasElement.dataset.theme = theme;
      try {
        const [first, ...others] = wordTops();
        await expect(others).toHaveLength(2);
        for (const top of others) await expect(Math.abs(top - first!)).toBeLessThanOrEqual(0.5);
      } finally {
        delete canvasElement.dataset.theme;
      }
    }
  },
};

const MANY = [
  ["overview", "Overview"],
  ["interviews", "Interviews"],
  ["offer", "Offer"],
  ["notes", "Notes"],
  ["files", "Files"],
  ["contacts", "Contacts"],
  ["questions", "Questions for the hiring manager"],
] as const;

/** Seven tabs in a 16rem column, too many to fit, with the given tab selected */
function ManyTabs({ selected }: { selected: string }) {
  return (
    <Tabs defaultValue={selected}>
      <TabList aria-label={`Application, ${selected} selected`}>
        {MANY.map(([value, label]) => (
          <Tab key={value} value={value}>
            {label}
          </Tab>
        ))}
      </TabList>
      {MANY.map(([value, label]) => (
        <TabPanel key={value} value={value}>
          What the {label.toLowerCase()} section holds.
        </TabPanel>
      ))}
    </Tabs>
  );
}

function scrollingRows() {
  return (
    <div className="grid w-64 gap-8">
      <ManyTabs selected="overview" />
      <ManyTabs selected="contacts" />
    </div>
  );
}

/**
 * Tabs that don't fit stay on one line and scroll sideways inside their row, with no scrollbar. The row fades out at
 * whichever edge has more tabs (in browsers with scroll-driven animations). The selected tab starts in view, as in the
 * second row, and the arrow keys and a click scroll a tab clear of the fade. Scroll with a trackpad or Shift and
 * the mouse wheel, or click a faded tab.
 */
export const Scrolling: Story = {
  render: scrollingRows,
};

/** The px value of a registered length custom property on an element */
const px = (element: Element, property: string) => parseFloat(getComputedStyle(element).getPropertyValue(property));

/**
 * Scrolling's checks: each row stays on one line and scrolls inside itself, the page doesn't scroll sideways, a
 * selected tab starts in view, the fade is on whichever edge has more, a tab the arrow keys reach stops clear of the
 * fade with its whole focus ring inside the row, a clicked tab under the fade scrolls clear of it, and the line under
 * the row is there in light and hot dog.
 * Hidden from the sidebar and the docs page (`!dev`, `!autodocs`): it presses keys and scrolls the rows, and switches
 * the page to hot dog while it checks. `pnpm test` still runs it.
 */
export const ScrollingTest: Story = {
  tags: ["!dev", "!autodocs"],
  render: scrollingRows,
  play: async ({ canvasElement, userEvent }) => {
    // Tabs are measured and scrolled in the page's own font: one arriving late widens them after Base UI has scrolled
    await document.fonts.ready;
    const [first, second] = [...canvasElement.querySelectorAll<HTMLElement>(".tabs__list")];
    await expect(second).toBeDefined();
    const ring = parseFloat(getComputedStyle(first!).paddingLeft);
    const fade = parseFloat(getComputedStyle(first!).scrollPaddingLeft);
    await expect(ring).toBeGreaterThanOrEqual(4);
    await expect(fade).toBeGreaterThanOrEqual(24);
    const fades = CSS.supports("animation-timeline: scroll()");

    /** The part of the row a tab can be seen in: inside the ring room, and clear of the fade at each edge (the fade
        runs from the row's outer edge, over the ring room) */
    const clear = (row: HTMLElement) => {
      const box = row.getBoundingClientRect();
      const [start, end] = fades ? [px(row, "--tabs-fade-start"), px(row, "--tabs-fade-end")] : [0, 0];
      return { left: box.left + Math.max(ring, start) - 1, right: box.right - Math.max(ring, end) + 1 }; // scroll positions round
    };
    const inView = async (row: HTMLElement, tab: Element) => {
      const box = tab.getBoundingClientRect();
      const { left, right } = clear(row);
      const name = tab.textContent;
      await expect(box.right, `${name}'s end edge`).toBeLessThanOrEqual(right);
      // A tab wider than the clear part of the row can't fit in it: its start stays under the fade
      if (box.width <= right - left) await expect(box.left, `${name}'s start edge`).toBeGreaterThanOrEqual(left);
    };

    for (const theme of [undefined, "hotdog"]) {
      if (theme) canvasElement.dataset.theme = theme;
      try {
        for (const row of [first!, second!]) {
          await expect(row.scrollWidth).toBeGreaterThan(row.clientWidth);
          const tops = new Set([...row.querySelectorAll(".tabs__tab")].map((tab) => Math.round(tab.getBoundingClientRect().top)));
          await expect(tops.size).toBe(1);
          // The line under the row: a background as thick as --tabs-line, thicker in hot dog
          await expect(getComputedStyle(row).backgroundImage).toContain("linear-gradient");
          await expect(px(row.closest(".tabs")!, "--tabs-line")).toBe(theme ? 2 : 1);
        }
        await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
      } finally {
        delete canvasElement.dataset.theme;
      }
    }

    // The second row's selected tab, near the end, starts in view inside the row. Base UI scrolls it there when the
    // row mounts, which can be before the page's font arrives and widens the tabs, so it's only checked to be in view,
    // not clear of the fade.
    const selected = second!.querySelector('[aria-selected="true"]')!.getBoundingClientRect();
    const secondBox = second!.getBoundingClientRect();
    await expect(selected.left).toBeGreaterThanOrEqual(secondBox.left + ring - 1);
    await expect(selected.right).toBeLessThanOrEqual(secondBox.right - ring + 1);

    // At the start, the fade is only at the end edge
    if (fades) {
      await expect(first!.scrollLeft).toBe(0);
      await waitFor(() => expect(px(first!, "--tabs-fade-end")).toBeCloseTo(fade, 0));
      await expect(px(first!, "--tabs-fade-start")).toBe(0);
    }

    // The arrow keys scroll each tab they reach clear of the fade, with its whole focus ring inside the row
    await userEvent.tab();
    const tabs = [...first!.querySelectorAll<HTMLElement>(".tabs__tab")];
    await expect(tabs[0]).toHaveFocus();
    for (let index = 1; index < tabs.length; index++) {
      await userEvent.keyboard("{ArrowRight}");
      await expect(tabs[index]).toHaveFocus();
      await waitFor(() => inView(first!, tabs[index]!));
      const box = tabs[index]!.getBoundingClientRect();
      const row = first!.getBoundingClientRect();
      await expect(box.top - ring).toBeGreaterThanOrEqual(row.top - 0.5);
      await expect(box.bottom + ring).toBeLessThanOrEqual(row.bottom + 0.5);
    }

    // Clicking a tab under the fade selects it and scrolls it clear of the fade: the second row's first tab that
    // starts left of the clear part of the row
    const faded = [...second!.querySelectorAll<HTMLElement>(".tabs__tab")].find(
      (tab) => tab.getBoundingClientRect().left < clear(second!).left && tab.getBoundingClientRect().right > second!.getBoundingClientRect().left + ring,
    );
    await expect(faded).toBeDefined();
    await userEvent.click(faded!);
    await expect(faded).toHaveAttribute("aria-selected", "true");
    await waitFor(() => inView(second!, faded!));

    // At the end, the fade is only at the start edge
    await expect(first!.scrollLeft).toBeGreaterThan(0);
    if (fades) {
      await waitFor(() => expect(px(first!, "--tabs-fade-start")).toBeCloseTo(fade, 0));
      await expect(px(first!, "--tabs-fade-end")).toBe(0);
    }
  },
};

/** Tab to the row, then use Left, Right, Home, and End: each tab's panel shows as it's reached. Tab again to the panel. */
export const Keyboard: Story = {
  render: () => (
    <div className="w-lg max-w-full">
      <Tabs defaultValue="overview">
        <Sections disabled={["files"]} />
      </Tabs>
    </div>
  ),
};

/**
 * Keyboard's checks: Tab lands on the selected tab; the arrows move and show each panel, wrapping at the ends; a
 * disabled tab is reached but never selected; Tab again reaches the panel, with its focus ring.
 * Hidden from the sidebar and the docs page (`!dev`, `!autodocs`): it switches panels as it goes. `pnpm test` still
 * runs it.
 */
export const KeyboardTest: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => (
    <div className="w-lg max-w-full">
      <Tabs defaultValue="overview">
        <Sections disabled={["files"]} />
      </Tabs>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const tab = (name: string) => canvas.getByRole("tab", { name });
    await userEvent.tab();
    await expect(tab("Overview")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(tab("Notes")).toHaveFocus();
    await expect(tab("Notes")).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByText(SECTIONS[1]!.words)).toBeVisible();
    await userEvent.keyboard("{ArrowRight}");
    await expect(tab("Files")).toHaveFocus();
    await expect(tab("Files")).toHaveAttribute("aria-selected", "false");
    await expect(tab("Notes")).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Home}");
    await expect(tab("Overview")).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{ArrowLeft}");
    await expect(tab("Files")).toHaveFocus();
    await userEvent.tab();
    const panel = canvas.getByRole("tabpanel");
    await expect(panel).toHaveFocus();
    await expect(panel).toHaveAccessibleName("Overview");
    const ring = getComputedStyle(panel);
    await expect(ring.outlineStyle).toBe("solid");
    await expect(parseFloat(ring.outlineWidth)).toBeGreaterThanOrEqual(2);
    // The ring clears the row, so it never covers the selected tab's underline
    const ringTop = panel.getBoundingClientRect().top - parseFloat(ring.outlineOffset) - parseFloat(ring.outlineWidth);
    await expect(ringTop).toBeGreaterThanOrEqual(canvas.getByRole("tablist").getBoundingClientRect().bottom);
  },
};

/** Right to left: the row starts at the right, the first tab rightmost. The arrow keys follow Base UI's direction (see revisit.md). */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar" className="w-lg max-w-full">
      <Tabs defaultValue="overview">
        <TabList aria-label="الطلب">
          <Tab value="overview">نظرة عامة</Tab>
          <Tab value="notes">ملاحظات</Tab>
          <Tab value="files">ملفات</Tab>
        </TabList>
        <TabPanel value="overview">مصمم منتجات أول. تم التقديم في ١٢ نوفمبر.</TabPanel>
        <TabPanel value="notes">مكالمة مع مدير التوظيف يوم الجمعة.</TabPanel>
        <TabPanel value="files">السيرة الذاتية وخطاب التقديم.</TabPanel>
      </Tabs>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const tabs = [...canvasElement.querySelectorAll<HTMLElement>(".tabs__tab")];
    await expect(tabs).toHaveLength(3);
    const [first, second] = tabs.map((tab) => tab.getBoundingClientRect());
    await expect(first!.left).toBeGreaterThan(second!.left);
    await waitFor(() => expect(getComputedStyle(tabs[0]!, "::after").opacity).toBe("1"));
    await expect(getComputedStyle(tabs[1]!, "::after").opacity).toBe("0");
  },
};

function HitAreaTabs() {
  return (
    <div className="w-lg max-w-full p-6">
      <Tabs defaultValue="overview">
        <TabList aria-label="Application">
          <Tab value="overview">Overview</Tab>
          <Tab value="notes">
            Notes <Badge>3</Badge>
          </Tab>
          <Tab value="q">Q</Tab>
        </TabList>
        <TabPanel value="overview">{SECTIONS[0]!.words}</TabPanel>
        <TabPanel value="notes">{SECTIONS[1]!.words}</TabPanel>
        <TabPanel value="q">Questions for the hiring manager.</TabPanel>
      </Tabs>
    </div>
  );
}

/** Each tab is a whole target, at least `target-min` in both directions: 24px with a mouse, 44px on touch. Even "Q". */
export const HitArea: Story = {
  render: () => <HitAreaTabs />,
};

async function checkHitAreas(canvasElement: HTMLElement, size: number) {
  const tabs = [...canvasElement.querySelectorAll<HTMLElement>(".tabs__tab")];
  await expect(tabs.length).toBe(3);
  const control = measure("--control-md", canvasElement);
  for (const tab of tabs) {
    const box = tab.getBoundingClientRect();
    await expect(box.height).toBeGreaterThanOrEqual(Math.max(size, control) - 0.5);
    await expect(box.width).toBeGreaterThanOrEqual(size - 0.5);
    // Its words, its corners, and its padding all reach the tab
    for (const [x, y] of [
      [box.left + box.width / 2, box.top + box.height / 2],
      [box.left + 2, box.top + 2],
      [box.right - 2, box.bottom - 2],
    ] as const) {
      await expect(tab.contains(document.elementFromPoint(x, y))).toBe(true);
    }
  }
}

/**
 * HitArea's checks, with a mouse and on touch: every tab is at least target-min in both directions and control-md
 * tall, and a press anywhere on it reaches it.
 * Hidden from the sidebar and the docs page (`!dev`, `!autodocs`): it switches the page to touch sizes while it
 * checks, which moves things. `pnpm test` still runs it.
 */
export const HitAreaTest: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => <HitAreaTabs />,
  play: async ({ canvasElement }) => {
    const mouse = measure("--target-min", canvasElement);
    await expect(mouse).toBeGreaterThanOrEqual(24);
    await checkHitAreas(canvasElement, mouse);
    canvasElement.dataset.pointer = "coarse";
    try {
      const touch = measure("--target-min", canvasElement);
      await expect(touch).toBeGreaterThanOrEqual(44);
      await checkHitAreas(canvasElement, touch);
    } finally {
      delete canvasElement.dataset.pointer;
    }
  },
};

/**
 * Tabs in a shadow root with only its own CSS, which no reset reaches: its tabs have no browser border, fill, or font
 * of their own, and a hidden panel takes no room.
 */
export const WithoutCssReset: Story = {
  render: () => <ShadowTabs />,
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector("[data-shadow-host]");
    await waitFor(() => expect(host?.shadowRoot?.querySelector("button")).toBeInstanceOf(HTMLButtonElement));
    const root = host!.shadowRoot!;
    const tabs = [...root.querySelectorAll("button")];
    await expect(tabs).toHaveLength(3);
    const tab = getComputedStyle(tabs[1]!);
    await expect(tab.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    await expect(tab.borderTopWidth).toBe(`${measure("--border-thin", canvasElement)}px`);
    await expect(tab.borderTopColor).toBe("rgba(0, 0, 0, 0)");
    await expect(tab.fontWeight).toBe("600");
    await expect(tab.fontFamily).toContain("Geist");
    await expect([tab.marginTop, tab.marginLeft]).toEqual(["0px", "0px"]);
    const panels = [...root.querySelectorAll<HTMLElement>(".tabs__panel")];
    await expect(panels).toHaveLength(3);
    for (const panel of panels.slice(1)) {
      await expect(panel).toHaveAttribute("hidden");
      await expect(panel.getBoundingClientRect().height).toBe(0);
    }
  },
};

function ShadowTabs() {
  const host = useRef<HTMLDivElement>(null);
  const [root, setRoot] = useState<ShadowRoot | null>(null);
  // A layout effect, so the shadow root and its content are there before the play function starts
  useLayoutEffect(() => {
    const element = host.current;
    if (element) setRoot(element.shadowRoot ?? element.attachShadow({ mode: "open" }));
  }, []);
  return (
    <div ref={host} data-shadow-host="" className="w-lg max-w-full">
      {root &&
        createPortal(
          <>
            <style>{tabsCss}</style>
            <Tabs defaultValue="overview">
              <Sections />
            </Tabs>
          </>,
          root,
        )}
    </div>
  );
}

/** Every state, a count, and a selected tab that's disabled, in all three themes at once. Chromatic snapshots this one. */
export const AllThemes: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="grid">
      {(["light", "dark", "hotdog"] as const).map((theme) => (
        <section key={theme} data-theme={theme} className="grid gap-6 p-8" style={{ background: "var(--bg)", color: "var(--ink)" }}>
          <h2 className="text-label">{theme === "hotdog" ? "Hot dog" : theme}</h2>
          <div className="grid w-lg max-w-full gap-8">
            <Tabs defaultValue="overview">
              <Sections disabled={["files"]} count={3} />
            </Tabs>
            <Tabs defaultValue="notes">
              <Sections disabled={["notes"]} />
            </Tabs>
          </div>
        </section>
      ))}
    </div>
  ),
};
