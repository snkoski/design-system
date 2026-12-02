import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import { Ellipsis } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { expect, waitFor } from "storybook/test";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card/Card";
import cardCss from "@/components/Card/card.css?inline";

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

/** The box inside a card's edge and padding, where its parts sit */
function contentBox(card: HTMLElement) {
  const box = card.getBoundingClientRect();
  const style = getComputedStyle(card);
  return {
    left: box.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft),
    right: box.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight),
  };
}

/** The menu button a card's actions usually hold */
function MoreOptions({ label = "More options" }: { label?: string }) {
  return (
    <Button variant="ghost" tone="neutral" size="sm" iconOnly aria-label={label}>
      <Ellipsis />
    </Button>
  );
}

/** A footer's buttons */
function FooterButtons() {
  return (
    <>
      <Button variant="secondary" size="sm">Edit application</Button>
      <Button variant="ghost" tone="danger" size="sm">Withdraw application</Button>
    </>
  );
}

// A realistic card width. (Defined outside meta: written inline, its context argument breaks Storybook's inference
// of the story args.)
const realisticWidth: Decorator = (Story, { parameters }) =>
  parameters.layout === "fullscreen" ? <Story /> : <div className="max-w-sm"><Story /></div>;

const meta = {
  title: "Components/Card",
  component: Card,
  args: {
    title: "Product designer",
    headingLevel: 3,
    description: "Applied Nov 12, 2026",
    children: "Remote, full time. $120,000 to $140,000 a year.",
    as: "div",
  },
  argTypes: {
    headingLevel: { control: "inline-radio", options: [2, 3, 4, 5, 6] },
    as: { control: "inline-radio", options: ["div", "li", "article", "section"] },
    actions: { control: false },
    footer: { control: false },
    ref: { control: false },
  },
  decorators: [realisticWidth],
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Change the words, the heading level, and the outer element in the Controls panel. */
export const Playground: Story = {
  render: (args) => <Card {...args} actions={<MoreOptions />} footer={<FooterButtons />} />,
};

/** Each part shows only when it has something in it: from a title alone to every part, and content alone. */
export const States: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="grid items-start gap-6 p-8 sm:grid-cols-2 lg:grid-cols-3">
      <Card title="Title only" />
      <Card title="Title and description" description="Applied Nov 12, 2026" />
      <Card title="With actions" description="Applied Nov 12, 2026" actions={<MoreOptions />} />
      <Card title="With a footer" footer={<FooterButtons />}>
        Remote, full time.
      </Card>
      <Card
        title="Every part"
        description={<Badge tone="success">Offer</Badge>}
        actions={<MoreOptions />}
        footer={<FooterButtons />}
      >
        Remote, full time. $120,000 to $140,000 a year.
      </Card>
      <Card>Content only: a card with no title, description, actions, or footer.</Card>
    </div>
  ),
};

/**
 * Cards in a list: each is an `<li>` in a `<ul role="list">`, so screen readers say how many there are. Its own
 * display drops the list marker; `role="list"` keeps Safari and VoiceOver reading it as a list without markers.
 */
export const AsList: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <ul role="list" className="grid gap-6 p-8 sm:grid-cols-2 lg:grid-cols-3">
      <Card as="li" title="Product designer" description="Applied Nov 12, 2026">Remote, full time.</Card>
      <Card as="li" title="Design engineer" description="Applied Nov 10, 2026">Hybrid, 3 days in the office.</Card>
      <Card as="li" title="UX researcher" description="Saved Nov 8, 2026">Remote, contract.</Card>
    </ul>
  ),
  play: async ({ canvas }) => {
    const items = canvas.getAllByRole("listitem");
    await expect(items).toHaveLength(3);
    // Storybook's reset hides markers anyway, so check the card's own display does: a grid isn't a list-item
    for (const item of items) await expect(getComputedStyle(item).display).toBe("grid");
  },
};

/** `as="section"`: a part of the page, named by the card's title, so screen readers list it as a region. */
export const AsSection: Story = {
  args: { as: "section", title: "Saved jobs", description: "3 jobs", children: "Product designer, design engineer, and UX researcher." },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("region", { name: "Saved jobs" })).toBe(canvasElement.querySelector(".card"));
  },
};

function TitleLinkCards() {
  return (
    <div className="flex flex-wrap items-start gap-6 p-8">
      <Card
        className="w-72"
        title={<a href="#job-42">Senior product designer, design systems</a>}
        description="Applied Nov 12, 2026"
      >
        Remote, full time.
      </Card>
      <Card
        className="w-72"
        title={
          <>
            Product designer at <a href="#acme">Acme Corporation of Greater Springfield</a>
          </>
        }
        description="Saved Nov 8, 2026"
      >
        Hybrid, 3 days in the office.
      </Card>
      <Card
        className="w-72"
        title={<a href="#job-7">UX researcher</a>}
        description={
          <>
            Posted by <a href="#globex">Globex</a>
          </>
        }
      >
        Remote, contract.
      </Card>
    </div>
  );
}

/**
 * A title can hold a link: the whole title, or a word in it. It's `ink` and underlined, and its hit area grows to
 * `--target-min` above and below each line (44px on touch) without moving anything. The card itself isn't a link.
 */
export const TitleLink: Story = {
  parameters: { layout: "fullscreen" },
  render: () => <TitleLinkCards />,
};

/**
 * Checks TitleLink's hit areas with a mouse and on touch: every line of each link is at least `--target-min` tall and
 * all of it is the link, and the title's height doesn't change. Then Tab shows the link's focus ring. Hidden from the
 * sidebar and docs, since it switches to touch sizes and moves focus when opened.
 */
export const TitleLinkTest: Story = {
  tags: ["!dev", "!autodocs"],
  parameters: { layout: "fullscreen" },
  render: () => <TitleLinkCards />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    // Measure in Geist, not the fallback font shown until it loads (font-display: swap)
    await document.fonts.ready;
    const links = [
      canvas.getByRole("link", { name: "Senior product designer, design systems" }),
      canvas.getByRole("link", { name: "Acme Corporation of Greater Springfield" }),
    ];
    const titles = links.map((link) => link.closest<HTMLElement>(".card__title")!);
    /** Where each line of a title's words sits: its text alone, not the link's padded box */
    const lines = (title: HTMLElement) => {
      const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
      const found: string[] = [];
      for (let text = walker.nextNode(); text; text = walker.nextNode()) {
        const range = document.createRange();
        range.selectNodeContents(text);
        for (const line of range.getClientRects()) found.push(`${line.left.toFixed(1)},${line.top.toFixed(1)},${line.width.toFixed(1)}`);
      }
      return found;
    };
    const heights = titles.map((title) => title.getBoundingClientRect().height);
    const words = titles.map(lines);
    const check = async (floor: number) => {
      const targetMin = measure("--target-min", canvasElement);
      await expect(targetMin).toBeGreaterThanOrEqual(floor);
      for (const link of links) {
        const boxes = [...link.getClientRects()];
        // Each link wraps, so every line's box is checked, not just one
        await expect(boxes.length).toBeGreaterThanOrEqual(2);
        for (const box of boxes) {
          await expect(box.height).toBeGreaterThanOrEqual(targetMin - 0.5);
          // At the line's ends and its middle, where the description under the title overlaps it
          for (const x of [box.left + 4, box.left + box.width / 2, box.right - 4]) {
            await expect(document.elementFromPoint(x, box.top + 1)).toBe(link);
            await expect(document.elementFromPoint(x, box.bottom - 1)).toBe(link);
          }
        }
      }
      // The hit area moves nothing: each title is as tall as it was, and every word is where it was
      for (const [i, title] of titles.entries()) {
        await expect(title.getBoundingClientRect().height).toBeCloseTo(heights[i]!, 1);
        await expect(lines(title)).toEqual(words[i]);
      }
      // A link in the description is above the title link's padding: a tap anywhere on it opens it
      const below = canvas.getByRole("link", { name: "Globex" });
      for (const box of below.getClientRects()) {
        for (const x of [box.left + 2, box.left + box.width / 2, box.right - 2]) {
          await expect(document.elementFromPoint(x, box.top + 1)).toBe(below);
          await expect(document.elementFromPoint(x, box.bottom - 1)).toBe(below);
        }
      }
    };
    await check(24);
    canvasElement.dataset.pointer = "coarse";
    try {
      await check(44);
      // On touch the ring is pulled back past the hit area's padding, to --focus-offset from the words
      await userEvent.tab();
      await expect(links[0]).toHaveFocus();
      await expect(links[0]!.matches(":focus-visible")).toBe(true);
      const touchRing = getComputedStyle(links[0]!);
      await expect(parseFloat(touchRing.paddingTop)).toBeGreaterThan(0);
      await expect(parseFloat(touchRing.outlineOffset) + parseFloat(touchRing.paddingTop)).toBeCloseTo(
        measure("--focus-offset", canvasElement),
        0,
      );
    } finally {
      delete canvasElement.dataset.pointer;
    }
    const ring = getComputedStyle(links[0]!);
    await expect(ring.outlineStyle).toBe("solid");
    await expect(parseFloat(ring.outlineWidth)).toBeCloseTo(measure("--focus-width", canvasElement), 1);
  },
};

/** A long title wraps beside its actions, and a word too long for the card breaks rather than spilling out. */
export const LongTitle: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="flex flex-wrap items-start gap-6 p-8">
      <Card
        className="w-60"
        title="Senior staff product designer, design systems and accessibility"
        description="Applied Nov 12, 2026"
        actions={<MoreOptions />}
      >
        Remote, full time.
      </Card>
      <Card
        className="w-60"
        title="Designer at Acmecorporationofgreaterspringfield"
        description="careers.acmecorporationofgreaterspringfield.example"
        actions={<MoreOptions />}
      >
        Hybrid, 3 days in the office.
      </Card>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await document.fonts.ready;
    for (const card of canvasElement.querySelectorAll<HTMLElement>(".card")) {
      const inside = contentBox(card);
      // Every line of the title and description sits inside the card's padding
      for (const part of card.querySelectorAll<HTMLElement>(".card__title, .card__description")) {
        const range = document.createRange();
        range.selectNodeContents(part);
        const lines = [...range.getClientRects()];
        // Each title is long enough to wrap
        if (part.matches(".card__title")) await expect(lines.length).toBeGreaterThan(1);
        for (const line of lines) {
          await expect(line.left).toBeGreaterThanOrEqual(inside.left - 0.5);
          await expect(line.right).toBeLessThanOrEqual(inside.right + 0.5);
        }
      }
      // A word splits across lines only when it's wider than the title's column
      const title = card.querySelector<HTMLElement>(".card__title")!;
      const text = title.firstChild!;
      for (const match of title.textContent!.matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(text, match.index);
        range.setEnd(text, match.index + match[0].length);
        const pieces = [...range.getClientRects()];
        if (pieces.length > 1) {
          const width = pieces.reduce((sum, piece) => sum + piece.width, 0);
          await expect(width, match[0]).toBeGreaterThan(title.clientWidth);
        }
      }
      // The actions stay inside too, at the end of the title's row
      const actions = card.querySelector(".card__actions")!.getBoundingClientRect();
      await expect(actions.right).toBeLessThanOrEqual(inside.right + 0.5);
      await expect(actions.left).toBeGreaterThan(card.querySelector(".card__title")!.getBoundingClientRect().right - 0.5);
    }
  },
};

/** `headingLevel` changes the heading's element, from `h2` to `h6`, never its size. */
export const HeadingLevels: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="grid items-start gap-6 p-8 sm:grid-cols-2 lg:grid-cols-3">
      {([2, 3, 4, 5, 6] as const).map((level) => (
        <Card key={level} title={`Heading level ${level}`} headingLevel={level} description={`An h${level}`} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const headings = canvas.getAllByRole("heading");
    await expect(headings.map((heading) => heading.tagName)).toEqual(["H2", "H3", "H4", "H5", "H6"]);
    const size = getComputedStyle(headings[0]!).fontSize;
    for (const heading of headings) await expect(getComputedStyle(heading).fontSize).toBe(size);
  },
};

/** A card in a list in a shadow root with only Card's CSS: no list marker, and the heading has no browser margin. */
export const WithoutCssReset: Story = {
  render: () => <ShadowCard />,
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector("[data-shadow-host]");
    await waitFor(() => expect(host?.shadowRoot?.querySelector("li")).toBeInstanceOf(HTMLLIElement));
    const root = host!.shadowRoot!;
    await expect(getComputedStyle(root.querySelector("li")!).display).toBe("grid");
    const heading = getComputedStyle(root.querySelector("h3")!);
    await expect([heading.marginTop, heading.marginBottom]).toEqual(["0px", "0px"]);
    await expect(heading.fontWeight).toBe("650");
  },
};

function ShadowCard() {
  const host = useRef<HTMLDivElement>(null);
  const [root, setRoot] = useState<ShadowRoot | null>(null);
  // A layout effect, so the shadow root and its card are there before the play function starts
  useLayoutEffect(() => {
    const element = host.current;
    if (element) setRoot(element.shadowRoot ?? element.attachShadow({ mode: "open" }));
  }, []);
  return (
    <div ref={host} data-shadow-host="">
      {root &&
        createPortal(
          <>
            <style>{cardCss}</style>
            <ul role="list">
              <Card as="li" title="Product designer" description="Applied Nov 12, 2026">
                Remote, full time.
              </Card>
            </ul>
          </>,
          root,
        )}
    </div>
  );
}

/** A card with every part, and a plain one, in all three themes at once. Chromatic snapshots this one. */
export const AllThemes: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="grid">
      {(["light", "dark", "hotdog"] as const).map((theme) => (
        <section key={theme} data-theme={theme} className="grid gap-4 p-8" style={{ background: "var(--bg)", color: "var(--ink)" }}>
          <h2 className="text-label">{theme === "hotdog" ? "Hot dog" : theme}</h2>
          <div className="grid items-start gap-6 sm:grid-cols-2">
            <Card
              title={<a href="#job-42">Product designer</a>}
              description={
                <>
                  Posted by <a href="#acme">Acme</a>
                </>
              }
              actions={<MoreOptions label={`More options (${theme})`} />}
              footer={<FooterButtons />}
            >
              Remote, full time. $120,000 to $140,000 a year.
            </Card>
            <Card title="Design engineer" description="Applied Nov 10, 2026">
              Hybrid, 3 days in the office.
            </Card>
            <Card
              className="w-60"
              title={<a href="#job-7">Senior product designer, design systems</a>}
              description={<Badge tone="success">Offer</Badge>}
            >
              Remote, contract.
            </Card>
          </div>
        </section>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const section of canvasElement.querySelectorAll<HTMLElement>("section[data-theme]")) {
      const hotdog = section.dataset.theme === "hotdog";
      const edge = tokenColor(hotdog ? "--ink" : "--border", section);
      const width = measure(hotdog ? "--border-thick" : "--border-thin", section);
      const ink = tokenColor("--ink", section);
      for (const card of section.querySelectorAll<HTMLElement>(".card")) {
        const style = getComputedStyle(card);
        await expect([style.borderTopColor, style.borderRightColor, style.borderBottomColor, style.borderLeftColor]).toEqual([edge, edge, edge, edge]);
        await expect(parseFloat(style.borderTopWidth)).toBeCloseTo(width, 1);
        // The hard shadow in hot dog only
        await expect(style.boxShadow === "none").toBe(!hotdog);
        // The card's own links are ink, never the page's brand link color
        for (const link of card.querySelectorAll<HTMLElement>(".card__title a, .card__description a")) {
          await expect(getComputedStyle(link).color).toBe(ink);
        }
      }
    }
  },
};
