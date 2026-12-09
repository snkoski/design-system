import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import {
  Archive,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  EllipsisVertical,
  FolderInput,
  Pencil,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/Button";
import { Separator } from "@/components/Separator";
import { Option, Options, Themes } from "@/experiments/Revisit/Compare";
import "@/experiments/Mocks/mocks.css";
import "@/experiments/Mocks/list-popup.css";
import "@/experiments/Mocks/menu.css";

const meta = {
  title: "Mocks/Menu",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** One row of a static menu. A plain button, not a menuitem: nothing here opens or closes. */
function Item({
  children,
  icon,
  start,
  end,
  description,
  highlighted,
  selected,
  danger,
  disabled,
}: {
  children: ReactNode;
  icon?: ReactNode;
  start?: ReactNode;
  end?: ReactNode;
  description?: string;
  highlighted?: boolean;
  selected?: boolean;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className="mock-list-popup__item"
      data-highlighted={highlighted ? "" : undefined}
      data-selected={selected ? "" : undefined}
      data-tone={danger ? "danger" : undefined}
      disabled={disabled}
    >
      {start}
      {icon}
      {description ? (
        <span className="mock-list-popup__text">
          <span>{children}</span>
          <span className="mock-list-popup__description">{description}</span>
        </span>
      ) : (
        <span className="mock-list-popup__text">{children}</span>
      )}
      {end && <span className="mock-list-popup__end">{end}</span>}
    </button>
  );
}

function Blocks() {
  return (
    <>
      <div className="mock-list-popup-stage__block" aria-hidden="true" />
      <div className="mock-list-popup-stage__block" data-size="lg" aria-hidden="true" />
      <div className="mock-list-popup-stage__block" aria-hidden="true" />
    </>
  );
}

/** Option A: a labelled Button opens it, plain rows, the danger item last and red */
function LabelledTrigger() {
  return (
    <div className="mock-list-popup-stage">
      <div className="mock-menu-bar">
        <p className="mock-menu-title">Website redesign</p>
        <div className="mock-list-popup-anchor mock-menu-anchor" data-align="end">
          <Button variant="secondary" iconEnd={<ChevronDown />}>
            Actions
          </Button>
          <div className="mock-list-popup">
            <Item>Rename</Item>
            <Item>Duplicate</Item>
            <Item>Archive</Item>
            <Separator className="mock-list-popup__separator" />
            <Item danger highlighted>
              Delete project
            </Item>
          </div>
        </div>
      </div>
      <Blocks />
    </div>
  );
}

const shortcut = (keys: string) => <kbd className="mock-menu-kbd">{keys}</kbd>;

/** Option B: an icon-only trigger at the end of each row, icons and shortcuts in the menu */
function IconTrigger({ theme }: { theme: string }) {
  const projects = [
    ["Website redesign", "Due 15 January"],
    ["Brand refresh", "Due 2 February"],
    ["Annual report", "Due 28 February"],
  ];
  return (
    <div className="mock-list-popup-stage">
      <ul className="mock-menu-rows" aria-label={`Projects, ${theme}, option B`}>
        {projects.map(([name, due], index) => (
          <li key={name}>
            <span className="mock-menu-rows__text">
              <span className="mock-menu-rows__name">{name}</span>
              <span className="mock-menu-rows__meta">{due}</span>
            </span>
            <div className="mock-list-popup-anchor mock-menu-anchor" data-align="end">
              <Button variant="ghost" size="sm" iconOnly aria-label={`More actions for ${name}`}>
                <EllipsisVertical />
              </Button>
              {index === 0 && (
                <div className="mock-list-popup" data-row="choice">
                  <Item icon={<Pencil />} end={shortcut("⌘E")}>
                    Rename
                  </Item>
                  <Item icon={<Copy />} end={shortcut("⌘D")} highlighted>
                    Duplicate
                  </Item>
                  <Item icon={<Archive />} end={shortcut("⌘⇧A")}>
                    Archive
                  </Item>
                  <Separator className="mock-list-popup__separator" />
                  <Item icon={<Trash2 />} end={shortcut("⌘⌫")}>
                    Delete project
                  </Item>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
      <Blocks />
    </div>
  );
}

const check = (on: boolean) => <Check className="mock-list-popup__check" data-hidden={on ? undefined : ""} />;
const dot = (on: boolean) => <span className="mock-menu-dot" data-hidden={on ? undefined : ""} aria-hidden="true" />;

/** Option C: radio and checkbox items, and one level of submenu, open */
function SettingsMenu() {
  return (
    <div className="mock-list-popup-stage" data-height="tall">
      <p className="mock-menu-title">Invoices</p>
      <div className="mock-menu-bar">
        <div className="mock-list-popup-anchor mock-menu-anchor">
          <Button variant="secondary" iconStart={<SlidersHorizontal />}>
            View
          </Button>
          <div className="mock-list-popup">
            <p className="mock-list-popup__group-label">Sort by</p>
            <Item start={dot(false)}>Client</Item>
            <Item start={dot(true)} selected>
              Due date
            </Item>
            <Item start={dot(false)}>Amount</Item>
            <Separator className="mock-list-popup__separator" />
            <Item start={check(true)} selected>
              Show paid invoices
            </Item>
            <Item start={check(false)}>Show totals</Item>
            <Separator className="mock-list-popup__separator" />
            <div className="mock-menu-sub">
              <Item start={check(false)} end={<ChevronRight />} highlighted>
                Group by
              </Item>
              <div className="mock-list-popup">
                <Item start={dot(false)}>Client</Item>
                <Item start={dot(true)} selected>
                  Status
                </Item>
                <Item start={dot(false)}>Don’t group</Item>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Blocks />
    </div>
  );
}

/** Option D: on a phone the menu is a sheet at the bottom, with descriptions and a disabled item */
function PhoneSheet() {
  return (
    <div className="mock-menu-phone" data-pointer="coarse">
      <div className="mock-menu-bar">
        <p className="mock-menu-title">Website redesign</p>
        <Button variant="ghost" iconOnly aria-label="More actions for Website redesign">
          <EllipsisVertical />
        </Button>
      </div>
      <Blocks />
      <div className="mock-dialog__backdrop" aria-hidden="true" />
      <div className="mock-menu-sheet">
        <p className="mock-menu-sheet__title">Website redesign</p>
        <Item icon={<Pencil />}>Rename</Item>
        <Item icon={<Copy />} description="Copies its tasks and settings, not its invoices.">
          Duplicate
        </Item>
        <Item icon={<FolderInput />} description="Only the team’s owners can move projects." disabled>
          Move to another team
        </Item>
        <Separator className="mock-list-popup__separator" />
        <Item icon={<Trash2 />} danger>
          Delete project
        </Item>
      </div>
    </div>
  );
}

/**
 * Draft looks for Menu (Linear SHA-24), side by side in every theme. Each menu is drawn open and static over a stand-in
 * page: no popup, focus handling, or keys. Its box and rows are the look Select and Combobox's mocks share: a
 * highlighted row has a fill and a bar at its start, and a chosen one a check or a dot, so neither shows by color
 * alone.
 *
 * ## Four styling options to choose between
 *
 * These are four different looks for the same component, not four components. Each is drawn below in light, dark, and
 * hot dog. Nothing is decided: pick one, or mix parts of them.
 *
 * - **Option A. Labelled button, plain rows, delete in red:** Our Button with words opens it, rows are as tall as a
 *   control (40px), and the destructive item is last, in danger red, filling danger-soft when highlighted. _(answers
 *   Q2, Q8, and Q10)_
 * - **Option B. Icon-only trigger, icons and shortcuts:** A ghost ⋮ named for its project, rows as tall as a choice row
 *   (32px), an icon on every row and shortcuts at the end, and delete marked only by being last. _(answers Q2, Q3, Q8,
 *   Q10, and Q11)_
 * - **Option C. Radio and checkbox items, one submenu:** A dot marks the chosen sort and a check each setting that’s
 *   on, under a group label, and a submenu opens one level to the side. The button sits at the start of a toolbar, so
 *   both fit. _(answers Q6 and Q7)_
 * - **Option D. A sheet on a phone, with a disabled item:** Below the small breakpoint the menu rises from the bottom,
 *   rows 44px for touch, with a second line, and a dimmed item whose line says why. _(answers Q9 and Q11)_
 *
 * ## Open questions
 *
 * Still open on the Linear ticket. Where an option above draws an answer to a question, its letter follows the
 * question.
 *
 * - **Q1. Parts API.:**
 * - **Q2. The trigger.:** _(Options A and B)_
 * - **Q3. An icon-only trigger's name.:** _(Option B)_
 * - **Q4. Link items.:** Base UI's `LinkItem` `render` takes an anchor component, which a router's link needs. This
 *   conflicts with the letter of "Don't pass `<a>` to a Base UI component's `render` prop".
 * - **Q5. Should a link item close the menu?:** Base UI's default is `false`, so the menu stays open after navigating
 *   in a single-page app.
 * - **Q6. Checkbox and radio items.:** _(Option C)_
 * - **Q7. Submenus.:** _(Option C)_
 * - **Q8. Destructive item.:** _(Options A and B)_
 * - **Q9. Disabled items.:** Base UI keeps them focusable, as the APG does. _(Option D)_
 * - **Q10. Item row height.:** _(Options A and B)_
 * - **Q11. Item extras.:** Icons (all or none, per Apple and Primer), descriptions or a second line, and
 *   keyboard-shortcut text. Any, all, or none. _(Options B and D)_
 * - **Q12. `modal`.:** Base UI defaults to `true`: page scroll is locked and outside clicks are blocked.
 * - **Q13. Popup CSS.:**
 * - **Q14. A popup arrow, and a filterable menu:** (Base UI's `Menu.Input`, marked Preview).
 * - **Q15. Context Menu and Menubar.:**
 */
export const Options_: Story = {
  name: "Options",
  render: () => (
    <div className="mock-wide">
      <Themes>
        {(theme) => (
          <Options>
            <Option
              title="A. Labelled button, plain rows, delete in red"
              note="Questions 2, 8, and 10: our Button with words opens it, rows are as tall as a control (40px), and the destructive item is last, in danger red, filling danger-soft when highlighted."
            >
              <LabelledTrigger />
            </Option>
            <Option
              title="B. Icon-only trigger, icons and shortcuts"
              note="Questions 2, 3, 8, 10, and 11: a ghost ⋮ named for its project, rows as tall as a choice row (32px), an icon on every row and shortcuts at the end, and delete marked only by being last."
            >
              <IconTrigger theme={theme} />
            </Option>
            <Option
              title="C. Radio and checkbox items, one submenu"
              note="Questions 6 and 7: a dot marks the chosen sort and a check each setting that’s on, under a group label, and a submenu opens one level to the side. The button sits at the start of a toolbar, so both fit."
            >
              <SettingsMenu />
            </Option>
            <Option
              title="D. A sheet on a phone, with a disabled item"
              note="Questions 9 and 11, and small screens: below the small breakpoint the menu rises from the bottom, rows 44px for touch, with a second line, and a dimmed item whose line says why."
            >
              <PhoneSheet />
            </Option>
          </Options>
        )}
      </Themes>
    </div>
  ),
};
