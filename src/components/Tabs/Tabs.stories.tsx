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

/** Every tab fits the row, the row wraps, and every line of each label sits inside its tab, the long one on several */
async function checkWrapping(canvasElement: HTMLElement) {
  const row = canvasElement.querySelector(".tabs__list")!.getBoundingClientRect();
  const tabs = [...canvasElement.querySelectorAll<HTMLElement>(".tabs__tab")];
  await expect(tabs).toHaveLength(4);
  const tops = new Set(tabs.map((tab) => Math.round(tab.getBoundingClientRect().top)));
  await expect(tops.size).toBeGreaterThan(1);
  for (const tab of tabs) {
    const box = tab.getBoundingClientRect();
    await expect(box.left).toBeGreaterThanOrEqual(row.left - 0.5);
    await expect(box.right).toBeLessThanOrEqual(row.right + 0.5);
    const range = document.createRange();
    range.selectNodeContents(tab.querySelector(".tabs__label")!);
    for (const line of range.getClientRects()) {
      await expect(line.left).toBeGreaterThanOrEqual(box.left);
      await expect(line.right).toBeLessThanOrEqual(box.right + 0.5);
      await expect(line.bottom).toBeLessThanOrEqual(box.bottom);
    }
  }
  const lines = document.createRange();
  lines.selectNodeContents(tabs[2]!.querySelector(".tabs__label")!);
  await expect(lines.getClientRects().length).toBeGreaterThan(1);
}

/**
 * Tabs that don't fit wrap onto another row, so every tab stays visible, and a label longer than the row wraps inside
 * its tab. The story checks every tab fits the row, the row wraps, and every line of each label sits inside its tab, also in hot dog.
 */
export const Wrapping: Story = {
  render: () => (
    <div className="w-64">
      <Tabs defaultValue="interview">
        <TabList aria-label="Application">
          <Tab value="interview">Interview</Tab>
          <Tab value="offer">Offer</Tab>
          <Tab value="questions">Questions for the hiring manager</Tab>
          <Tab value="files">Files</Tab>
        </TabList>
        <TabPanel value="interview">A video call with three people from the design team.</TabPanel>
        <TabPanel value="offer">No offer yet.</TabPanel>
        <TabPanel value="questions">How big is the team, and who would I work with most?</TabPanel>
        <TabPanel value="files">Resume and cover letter.</TabPanel>
      </Tabs>
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const theme of [undefined, "hotdog"]) {
      if (theme) canvasElement.dataset.theme = theme;
      try {
        await checkWrapping(canvasElement);
      } finally {
        delete canvasElement.dataset.theme;
      }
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
