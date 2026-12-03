import { useState } from "react";
import { Checkbox } from "@/components/Checkbox";
import { Collapsible } from "@/components/Collapsible";
import { Inspect } from "@/how-it-works/Inspect";

/* Live demos for Collapsible's "How it works" page. They render the real component, so what they show is what runs. */

/**
 * A collapsible, controlled by the demo so its state shows in the JSX: open and close it with its own button or the
 * checkbox, and watch aria-expanded, aria-controls, and the panel's hidden attribute change.
 */
export function Parts() {
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  return (
    <Inspect
      hint="Press the button, or tick open. Watch aria-expanded and aria-controls on the button, and hidden on the panel."
      controls={
        <div className="flex flex-wrap gap-x-6">
          <Checkbox checked={open} onCheckedChange={setOpen}>
            open
          </Checkbox>
          <Checkbox checked={long} onCheckedChange={setLong}>
            A long label
          </Checkbox>
        </div>
      }
    >
      <Collapsible
        label={long ? "Show how we work out the salary range for this role" : "Show salary details"}
        open={open}
        onOpenChange={setOpen}
        className="max-w-sm"
      >
        The range is $120,000 to $140,000 a year.
      </Collapsible>
    </Inspect>
  );
}
