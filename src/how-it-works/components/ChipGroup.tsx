import { useRef } from "react";
import { Button } from "@/components/Button";
import { Chip, ChipGroup } from "@/components/ChipGroup";
import { Entries, useSubmitted } from "@/how-it-works/components/Checkbox";
import "@/how-it-works/demo.css";
import "@/how-it-works/components/checkbox.css";

/* Live demos for Chip group's "How it works" page. They render the real components, so what they show is what runs. */

/**
 * A chip group in a form, and what the form would send: one entry per chosen chip, all under the group's name. The
 * disabled chip never sends. Resetting the form puts back the chips it started with.
 */
export function SkillsForm() {
  const form = useRef<HTMLFormElement>(null);
  const { entries } = useSubmitted(form);
  const skills = entries.filter(([name]) => name === "skills").map(([, value]) => value);
  return (
    <div className="explain">
      <p className="explain__note">
        Choose and unchoose chips, then reset the form. Under them is what the form would send right now, read with{" "}
        <code>new FormData(form)</code>.
      </p>
      <form ref={form} className="checkbox-demo__form" onSubmit={(event) => event.preventDefault()}>
        <ChipGroup label="Skills" name="skills" defaultValue={["css", "typescript"]}>
          <Chip value="css">CSS</Chip>
          <Chip value="figma">Figma</Chip>
          <Chip value="react">React</Chip>
          <Chip value="rust" disabled>
            Rust (coming soon)
          </Chip>
          <Chip value="typescript">TypeScript</Chip>
        </ChipGroup>
        <Button type="reset" variant="secondary">
          Reset form
        </Button>
      </form>
      <Entries entries={entries} />
      <p className="explain__readout">
        On a server, or with <code>formData.getAll("skills")</code>, that's the list{" "}
        <code>[{skills.map((skill) => `"${skill}"`).join(", ")}]</code>.
      </p>
    </div>
  );
}
