import { useState } from "react";
import { Accordion, AccordionItem } from "@/components/Accordion";
import type { AccordionHeadingLevel } from "@/components/Accordion";
import { Checkbox } from "@/components/Checkbox";
import { Segment, SegmentedControl } from "@/components/SegmentedControl";
import { Inspect } from "@/how-it-works/Inspect";

/* Live demos for Accordion's "How it works" page. They render the real components, so what they show is what runs. */

/**
 * An accordion controlled by the demo, so the open sections show in the JSX: open and close sections, switch
 * `multiple`, and change the heading level, and watch aria-expanded, the headings, and the panels' hidden attribute.
 */
export function Parts() {
  const [value, setValue] = useState<string[]>(["remote"]);
  const [multiple, setMultiple] = useState(true);
  const [level, setLevel] = useState<AccordionHeadingLevel>(3);
  return (
    <Inspect
      hint="Open and close sections. Watch aria-expanded on each button, hidden on each panel, and the heading tags."
      controls={
        <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
          <SegmentedControl label="headingLevel" value={String(level)} onValueChange={(next) => setLevel(Number(next) as AccordionHeadingLevel)}>
            {[2, 3, 4, 5, 6].map((option) => (
              <Segment key={option} value={String(option)}>
                {option}
              </Segment>
            ))}
          </SegmentedControl>
          <Checkbox checked={multiple} onCheckedChange={setMultiple}>
            multiple
          </Checkbox>
        </div>
      }
    >
      <Accordion value={value} onValueChange={setValue} multiple={multiple} headingLevel={level} className="max-w-md">
        <AccordionItem value="apply" title="How do I apply?">
          Send your resume and a short note.
        </AccordionItem>
        <AccordionItem value="remote" title="Is the role remote?">
          Yes, anywhere in the Americas.
        </AccordionItem>
      </Accordion>
    </Inspect>
  );
}
