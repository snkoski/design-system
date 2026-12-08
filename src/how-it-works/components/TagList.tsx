import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Tag, TagList } from "@/components/TagList";
import { Inspect } from "@/how-it-works/Inspect";

/* Live demos for Tag list's "How it works" page. They render the real components, so what they show is what runs. */

const SKILLS = ["TypeScript", "React", "CSS"];

/** What has focus, in words: a tag's ×, the list itself, the add field, or the page */
function describeFocus(add: HTMLElement | null) {
  const active = document.activeElement;
  if (!active || active === document.body) return "the page (nothing)";
  if (active.matches(".tag-list")) return "the list itself";
  if (active === add) return "the Add skill field";
  if (active.matches(".tag-list__remove")) return `the × of ${active.closest(".tag-list__tag")?.querySelector(".tag-list__label")?.textContent}`;
  return "something else on the page";
}

/**
 * A tag list whose tags really go when their × is pressed, with an add field passed as `emptyFocusRef`, and a line
 * saying where focus is, so you can watch it move after each removal. The demo keeps the tags in its own state and
 * hands Inspect the real TagList and Tags, so the JSX it shows is theirs.
 */
export function Removing() {
  const [skills, setSkills] = useState(SKILLS);
  const [draft, setDraft] = useState("");
  const [focus, setFocus] = useState("the page (nothing)");
  const add = useRef<HTMLInputElement>(null);

  // Follows focus anywhere on the page, including when the list moves it
  useEffect(() => {
    const update = () => setFocus(describeFocus(add.current));
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    return () => {
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
    };
  }, []);

  const addSkill = () => {
    const skill = draft.trim();
    if (!skill || skills.some((other) => other.toLowerCase() === skill.toLowerCase())) return;
    setSkills((current) => [...current, skill]);
    setDraft("");
  };

  return (
    <Inspect
      hint="Tab to a tag's × and press Enter, or click it. Watch its <li> leave the HTML, and where focus lands."
      controls={
        <div className="grid max-w-sm gap-4">
          <Input
            ref={add}
            label="Add skill"
            description="Type a skill and press Enter. It's this list's emptyFocusRef."
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              addSkill();
            }}
          />
          <div className="flex flex-wrap items-center gap-4">
            <Button variant="secondary" size="sm" onClick={() => setSkills(SKILLS)}>
              Reset tags
            </Button>
            <p className="m-0">
              Focus is on {focus}.
            </p>
          </div>
        </div>
      }
    >
      <TagList aria-label="Skills" emptyFocusRef={add}>
        {skills.map((skill) => (
          <Tag key={skill} onRemove={() => setSkills((current) => current.filter((other) => other !== skill))}>
            {skill}
          </Tag>
        ))}
      </TagList>
    </Inspect>
  );
}
