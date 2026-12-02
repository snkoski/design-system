import { Ellipsis } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import type { CardElement, CardHeadingLevel } from "@/components/Card";
import { Checkbox } from "@/components/Checkbox";
import { Segment, SegmentedControl } from "@/components/SegmentedControl";
import { Inspect } from "@/how-it-works/Inspect";

/* Live demos for Card's "How it works" page. Every one renders the real Card, styled by the real card.css. */

/** One card, with its parts switched on and off and its element and heading level picked, so the HTML below shows each change. */
export function Parts() {
  const [as, setAs] = useState<CardElement>("div");
  const [level, setLevel] = useState<CardHeadingLevel>(3);
  const [link, setLink] = useState(false);
  const [description, setDescription] = useState(true);
  const [actions, setActions] = useState(false);
  const [content, setContent] = useState(true);
  const [footer, setFooter] = useState(false);
  const card = (
    <Card
      as={as}
      title={link ? <a href="#product-designer">Product designer</a> : "Product designer"}
      headingLevel={level}
      description={description ? "Applied Nov 12, 2026" : undefined}
      actions={
        actions ? (
          <Button variant="ghost" tone="neutral" size="sm" iconOnly aria-label="More options">
            <Ellipsis />
          </Button>
        ) : undefined
      }
      footer={footer ? <Button variant="secondary" size="sm">Edit application</Button> : undefined}
      className="max-w-sm"
    >
      {content ? "Remote, full time." : undefined}
    </Card>
  );
  return (
    <Inspect
      hint="Turn parts on and off and watch their elements come and go. Pick section and watch the card get its name from the title."
      controls={
        <div className="grid gap-4">
          <div className="flex flex-wrap items-end gap-4">
            <SegmentedControl label="as" value={as} onValueChange={(value) => setAs(value as CardElement)}>
              <Segment value="div">div</Segment>
              <Segment value="li">li</Segment>
              <Segment value="article">article</Segment>
              <Segment value="section">section</Segment>
            </SegmentedControl>
            <SegmentedControl
              label="headingLevel"
              value={String(level)}
              onValueChange={(value) => setLevel(Number(value) as CardHeadingLevel)}
            >
              {[2, 3, 4, 5, 6].map((option) => (
                <Segment key={option} value={String(option)}>
                  {option}
                </Segment>
              ))}
            </SegmentedControl>
          </div>
          <div className="flex flex-wrap gap-x-6">
            <Checkbox checked={link} onCheckedChange={setLink}>A link in the title</Checkbox>
            <Checkbox checked={description} onCheckedChange={setDescription}>description</Checkbox>
            <Checkbox checked={actions} onCheckedChange={setActions}>actions</Checkbox>
            <Checkbox checked={content} onCheckedChange={setContent}>Content</Checkbox>
            <Checkbox checked={footer} onCheckedChange={setFooter}>footer</Checkbox>
          </div>
        </div>
      }
    >
      {as === "li" ? <ul role="list">{card}</ul> : card}
    </Inspect>
  );
}
