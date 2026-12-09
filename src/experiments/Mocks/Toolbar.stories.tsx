import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Archive,
  Bold,
  Ellipsis,
  FolderInput,
  Italic,
  Link,
  List,
  ListOrdered,
  Paperclip,
  Plus,
  Redo2,
  Search,
  Strikethrough,
  Trash2,
  Undo2,
  UserPlus,
} from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { NativeSelect } from "@/components/NativeSelect";
import { Separator } from "@/components/Separator";
import { Option, Options, Themes } from "@/experiments/Revisit/Compare";
import "@/experiments/Mocks/mocks.css";
import "@/experiments/Mocks/toolbar.css";

const meta = {
  title: "Mocks/Toolbar",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** A ghost, small, icon-only Button, as buttons.md says toolbar buttons are. */
function Tool({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Button variant="ghost" size="sm" iconOnly aria-label={label}>
      {children}
    </Button>
  );
}

/** A toggle button. There's no Toggle component yet, so it's drawn here, styled from aria-pressed. */
function Toggle({ label, pressed = false, children }: { label: string; pressed?: boolean; children: ReactNode }) {
  return (
    <button type="button" className="mock-toolbar__toggle" aria-pressed={pressed} aria-label={label}>
      {children}
    </button>
  );
}

function Group({ children }: { children: ReactNode }) {
  return <div className="mock-toolbar__group">{children}</div>;
}

const history = (
  <Group>
    <Tool label="Undo">
      <Undo2 />
    </Tool>
    <Tool label="Redo">
      <Redo2 />
    </Tool>
  </Group>
);

const marks = (
  <Group>
    <Toggle label="Bold" pressed>
      <Bold />
    </Toggle>
    <Toggle label="Italic">
      <Italic />
    </Toggle>
    <Toggle label="Strikethrough">
      <Strikethrough />
    </Toggle>
  </Group>
);

const lists = (
  <Group>
    <Toggle label="Bulleted list" pressed>
      <List />
    </Toggle>
    <Toggle label="Numbered list">
      <ListOrdered />
    </Toggle>
  </Group>
);

const inserts = (
  <Group>
    <Tool label="Add link">
      <Link />
    </Tool>
    <Tool label="Attach file">
      <Paperclip />
    </Tool>
  </Group>
);

/** A destructive tool is ghost with the danger tone, which needs words, so it can't be icon-only. */
const remove = (
  <Group>
    <Button variant="ghost" size="sm" tone="danger" iconStart={<Trash2 />}>
      Delete note
    </Button>
  </Group>
);

const line = <Separator orientation="vertical" />;

/** The formatting tools above a project note: every group, with lines between them. */
function NoteTools({ pressed }: { pressed: "fill" | "edge" }) {
  return (
    <div className="mock-toolbar" data-pressed={pressed}>
      {history}
      {line}
      {marks}
      {line}
      {lists}
      {line}
      {inserts}
      {line}
      {remove}
    </div>
  );
}

/** A stand-in note under the toolbar: grey lines, no words. */
function Note() {
  return <div className="mock-toolbar-note" aria-hidden="true" />;
}

/**
 * Draft looks for Toolbar (Linear SHA-13), side by side in every theme. Pressed tools are drawn here, styled from
 * aria-pressed, since there's no Toggle yet. Nothing here is decided.
 */
export const Options_: Story = {
  name: "Options",
  render: () => (
    <div className="mock-wide">
      <Themes>
        {(theme) => (
          <Options>
            <Option
              title="A. Bare row, wraps on a phone"
              note="Questions 4, 5, and 12: a pressed tool is filled like a primary button, the row has no box, and at 320px the groups wrap onto a second row. Nothing changes in hot dog but the buttons' own looks."
            >
              <div className="mock-toolbar-stack">
                <NoteTools pressed="fill" />
                <Note />
              </div>
              <div className="mock-narrow">
                <div className="mock-toolbar-stack">
                  <NoteTools pressed="fill" />
                  <Note />
                </div>
              </div>
            </Option>
            <Option
              title="B. Boxed, a More menu on a phone"
              note="Questions 4, 5, and 12: a pressed tool gets an ink edge and a bolder icon, the row is a box with an edge like RichText's (a thick ink edge and a hard shadow in hot dog), and at 320px the last groups move into More tools, drawn open."
            >
              <div className="mock-toolbar" data-pressed="edge" data-look="box">
                {history}
                {line}
                {marks}
                {line}
                {lists}
                {line}
                {inserts}
                {line}
                {remove}
              </div>
              <div className="mock-narrow">
                <div className="mock-toolbar-stack">
                  <div className="mock-toolbar" data-pressed="edge" data-look="box">
                    {history}
                    {line}
                    {marks}
                    {line}
                    <Group>
                      <Tool label="More tools">
                        <Ellipsis />
                      </Tool>
                    </Group>
                  </div>
                  <div className="mock-toolbar-menu">
                    <button type="button" className="mock-toolbar-menu__item">
                      <List aria-hidden="true" />
                      Bulleted list
                    </button>
                    <button type="button" className="mock-toolbar-menu__item">
                      <ListOrdered aria-hidden="true" />
                      Numbered list
                    </button>
                    <button type="button" className="mock-toolbar-menu__item">
                      <Link aria-hidden="true" />
                      Add link
                    </button>
                    <button type="button" className="mock-toolbar-menu__item">
                      <Paperclip aria-hidden="true" />
                      Attach file
                    </button>
                    <button type="button" className="mock-toolbar-menu__item" data-tone="danger">
                      <Trash2 aria-hidden="true" />
                      Delete note
                    </button>
                  </div>
                </div>
              </div>
            </Option>
            <Option
              title="C. Compact words above a task list, scrolls on a phone"
              note="Questions 4, 5, 6, and 12: actions on chosen tasks with an icon and a word, no toggles, compact density set by the toolbar itself, and a line under the row (thick ink in hot dog). At 320px the row scrolls sideways inside its own box."
            >
              <div className="mock-toolbar-stack">
                <div className="mock-toolbar" data-look="line" data-density="compact">
                  <Button variant="ghost" iconStart={<Plus />}>
                    Add task
                  </Button>
                  {line}
                  <Button variant="ghost" iconStart={<UserPlus />}>
                    Assign
                  </Button>
                  <Button variant="ghost" iconStart={<FolderInput />}>
                    Move
                  </Button>
                  <Button variant="ghost" iconStart={<Archive />}>
                    Archive
                  </Button>
                  {line}
                  <Button variant="ghost" tone="danger" iconStart={<Trash2 />}>
                    Delete
                  </Button>
                </div>
                <Note />
              </div>
              <div className="mock-narrow">
                <div className="mock-toolbar-stack">
                  <div className="mock-toolbar-scroll">
                    <div className="mock-toolbar" data-look="line" data-density="compact" data-wrap="none">
                      <Button variant="ghost" iconStart={<Plus />}>
                        Add task
                      </Button>
                      {line}
                      <Button variant="ghost" iconStart={<UserPlus />}>
                        Assign
                      </Button>
                      <Button variant="ghost" iconStart={<FolderInput />}>
                        Move
                      </Button>
                      <Button variant="ghost" iconStart={<Archive />}>
                        Archive
                      </Button>
                      {line}
                      <Button variant="ghost" tone="danger" iconStart={<Trash2 />}>
                        Delete
                      </Button>
                    </div>
                  </div>
                  <Note />
                </div>
              </div>
            </Option>
            <Option
              title="D. A filter bar is a named group, not a toolbar"
              note="Questions 1 and 3: search and selects keep their own labels and Tab stops in a group named Filters, with a result count after them. At 320px each field takes the full width."
            >
              <FilterBar id={`d-${theme}`} name={`Filters, D, ${theme}`} />
              <div className="mock-narrow">
                <FilterBar id={`d2-${theme}`} name={`Filters, D phone, ${theme}`} />
              </div>
            </Option>
          </Options>
        )}
      </Themes>
    </div>
  ),
};

/** Ordinary form controls in a row, inside a named group. Each keeps its own Tab stop and keys. */
function FilterBar({ id, name }: { id: string; name: string }) {
  return (
    <div className="mock-filter-bar" role="group" aria-label={name}>
      <Input
        className="mock-filter-bar__search"
        label="Search tasks"
        name={`${id}-search`}
        type="search"
        iconStart={<Search />}
      />
      <NativeSelect
        label="Status"
        name={`${id}-status`}
        placeholder={undefined}
        defaultValue="all"
        options={[
          { value: "all", label: "Any status" },
          { value: "active", label: "Active" },
          { value: "hold", label: "On hold" },
          { value: "done", label: "Done" },
        ]}
      />
      <NativeSelect
        label="Owner"
        name={`${id}-owner`}
        placeholder={undefined}
        defaultValue="anyone"
        options={[
          { value: "anyone", label: "Anyone" },
          { value: "ana", label: "Ana Ruiz" },
          { value: "ben", label: "Ben Okafor" },
          { value: "chen", label: "Chen Wei" },
        ]}
      />
      <div className="mock-filter-bar__end">
        <Button variant="ghost">Clear filters</Button>
        <p className="mock-filter-bar__count">12 tasks</p>
      </div>
    </div>
  );
}
