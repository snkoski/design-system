import { Ellipsis } from "lucide-react";
import { describe, expect, it } from "vitest";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { DatePicker } from "@/components/DatePicker";
import { enGB, srLatn } from "@/date-locales";
import { toJsx } from "@/how-it-works/jsx";

function Local({ children }: { children?: React.ReactNode }) {
  return <div>{children}</div>;
}

describe("toJsx", () => {
  it("writes a component the package exports with its import", () => {
    expect(toJsx(<Button variant="secondary">Edit application</Button>)).toBe(
      'import { Button } from "design-system";\n\n<Button variant="secondary">Edit application</Button>',
    );
  });

  it("writes HTML elements without an import", () => {
    expect(toJsx(<a href="#jobs">Jobs</a>)).toBe('<a href="#jobs">Jobs</a>');
  });

  it("writes true as the bare prop, other values in braces, and leaves out undefined", () => {
    expect(toJsx(<Button iconOnly aria-label="More options" disabled={false} tone={undefined} data-count={3} />)).toBe(
      'import { Button } from "design-system";\n\n<Button iconOnly aria-label="More options" disabled={false} data-count={3} />',
    );
  });

  it("writes elements passed as props, and imports lucide-react's icons by name", () => {
    const jsx = toJsx(
      <Card
        title="Product designer"
        actions={
          <Button variant="ghost" iconOnly aria-label="More options">
            <Ellipsis />
          </Button>
        }
        footer={<Button size="sm">Edit application</Button>}
      >
        Remote, full time.
      </Card>,
    );
    expect(jsx).toBe(
      [
        'import { Button, Card } from "design-system";',
        'import { Ellipsis } from "lucide-react";',
        "",
        "<Card",
        '  title="Product designer"',
        "  actions={",
        '    <Button variant="ghost" iconOnly aria-label="More options">',
        "      <Ellipsis />",
        "    </Button>",
        "  }",
        '  footer={<Button size="sm">Edit application</Button>}',
        ">",
        "  Remote, full time.",
        "</Card>",
      ].join("\n"),
    );
  });

  it("keeps a short element on one line and breaks a long one over several", () => {
    expect(toJsx(<Card title="Jobs">Two</Card>)).toBe('import { Card } from "design-system";\n\n<Card title="Jobs">Two</Card>');
    expect(toJsx(<Card title="Jobs" description="Applied Nov 12, 2026, through the company's own careers page" />)).toBe(
      'import { Card } from "design-system";\n\n<Card\n  title="Jobs"\n  description="Applied Nov 12, 2026, through the company\'s own careers page"\n/>',
    );
  });

  it("leaves out children that render nothing, and escapes braces and angle brackets in text", () => {
    expect(toJsx(<p>{false}{null}{undefined}a {"<b>"}</p>)).toBe('<p>a {"<"}b{">"}</p>');
  });

  it("writes a function as a placeholder, and a quote inside a string in braces", () => {
    expect(toJsx(<a href="#x" onClick={() => {}} title={'Say "hi"'}>x</a>)).toBe('<a href="#x" onClick={…} title={"Say \\"hi\\""}>x</a>');
  });

  it("writes a ref as a placeholder, even one that points at an element, which can't be written out", () => {
    const ref = { current: document.createElement("input") };
    expect(toJsx(<input ref={ref} name="email" />)).toBe('<input ref={…} name="email" />');
    expect(toJsx(<input ref={() => {}} />)).toBe("<input ref={…} />");
  });

  it("writes a short object or array as a JavaScript literal on the prop's line", () => {
    expect(toJsx(<div data-style={{ width: 4, "--gap": "1rem" }} data-list={[1, "two"]} />)).toBe(
      '<div data-style={{ width: 4, "--gap": "1rem" }} data-list={[1, "two"]} />',
    );
  });

  it("writes a long array of objects one item a line", () => {
    const options = [
      { value: "saved", label: "Saved" },
      { value: "applied", label: "Applied" },
      { value: "interviewing", label: "Interviewing" },
    ];
    expect(toJsx(<select data-options={options} />)).toBe(
      [
        "<select",
        "  data-options={[",
        '    { value: "saved", label: "Saved" },',
        '    { value: "applied", label: "Applied" },',
        '    { value: "interviewing", label: "Interviewing" },',
        "  ]}",
        "/>",
      ].join("\n"),
    );
  });

  it("names a date-fns locale and imports it from the package's date-locales entry point", () => {
    expect(toJsx(<DatePicker label="Start date" locale={enGB} />)).toBe(
      'import { DatePicker } from "design-system";\nimport { enGB } from "design-system/date-locales";\n\n<DatePicker label="Start date" locale={enGB} />',
    );
    expect(toJsx(<DatePicker label="Start date" locale={srLatn} />)).toContain('import { srLatn } from "design-system/date-locales";');
  });

  it("names a component of the page's own by its function name, with no import", () => {
    expect(toJsx(<Local>Hi</Local>)).toBe("<Local>Hi</Local>");
  });

  it("writes fragments and lists", () => {
    expect(toJsx(<>{["a", "b"].map((item) => <li key={item}>{item}</li>)}</>)).toBe("<>\n  <li>a</li>\n  <li>b</li>\n</>");
  });
});
