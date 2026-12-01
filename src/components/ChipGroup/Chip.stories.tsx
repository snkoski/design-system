import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Chip } from "@/components/ChipGroup/Chip";
import { ChipGroup } from "@/components/ChipGroup/ChipGroup";

/** A Chip only works inside a ChipGroup, so stories render one around it, unless they bring their own. */
const inGroup: Decorator = (Story, { parameters }) =>
  parameters.ownGroup ? (
    <Story />
  ) : (
    <ChipGroup aria-label="Skills" defaultValue={parameters.groupValue as string[] | undefined}>
      <Story />
    </ChipGroup>
  );

const meta = {
  title: "Components/Chip",
  component: Chip,
  decorators: [inGroup],
  args: {
    value: "typescript",
    children: "TypeScript",
    disabled: false,
  },
  argTypes: {
    ref: { control: false },
  },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Change any prop in the Controls panel. The chip sits in a ChipGroup, which owns whether it's chosen. Click it to choose it. */
export const Playground: Story = {};

/**
 * Not chosen, chosen, disabled, and invalid. A chip that isn't chosen shows a plus; a chosen one is filled and shows a
 * check, so the state never relies on color alone. An invalid group gives every chip a danger edge.
 */
export const States: Story = {
  parameters: { ownGroup: true },
  render: () => (
    <div className="grid gap-6">
      <ChipGroup label="Skills" defaultValue={["css", "typescript"]}>
        <Chip value="accessibility">Not chosen</Chip>
        <Chip value="css">Chosen</Chip>
        <Chip value="figma" disabled>
          Disabled
        </Chip>
        <Chip value="typescript" disabled>
          Disabled and chosen
        </Chip>
      </ChipGroup>
      <ChipGroup label="Invalid" invalid defaultValue={["css"]} error="Choose at least two skills.">
        <Chip value="accessibility">Invalid</Chip>
        <Chip value="css">Invalid and chosen</Chip>
      </ChipGroup>
    </div>
  ),
  play: async ({ canvas }) => {
    const notChosen = canvas.getByRole("checkbox", { name: "Not chosen" });
    const chosen = canvas.getByRole("checkbox", { name: "Chosen" });
    // Only one of the two icons shows, and which one says whether it's chosen
    const shown = (chip: HTMLElement, part: string) => getComputedStyle(chip.querySelector(part)!).opacity;
    await waitFor(() => expect(shown(notChosen, ".chip__plus")).toBe("1"));
    await waitFor(() => expect(shown(notChosen, ".chip__check")).toBe("0"));
    await waitFor(() => expect(shown(chosen, ".chip__plus")).toBe("0"));
    await waitFor(() => expect(shown(chosen, ".chip__check")).toBe("1"));
  },
};

/** A disabled chip can't be chosen, leaves the tab order, and isn't submitted. The others still work. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Every state in all three themes at once. Chromatic snapshots this one. */
export const AllThemes: Story = {
  parameters: { layout: "fullscreen", ownGroup: true },
  render: () => (
    <div className="grid">
      {(["light", "dark", "hotdog"] as const).map((theme) => (
        <section key={theme} data-theme={theme} className="grid gap-4 p-8" style={{ background: "var(--bg)", color: "var(--ink)" }}>
          <h2 className="text-label">{theme === "hotdog" ? "Hot dog" : theme}</h2>
          <ChipGroup aria-label={`Chips, ${theme}`} defaultValue={["css", "typescript"]}>
            <Chip value="accessibility">Not chosen</Chip>
            <Chip value="css">Chosen</Chip>
            <Chip value="figma" disabled>
              Disabled
            </Chip>
            <Chip value="typescript" disabled>
              Disabled and chosen
            </Chip>
          </ChipGroup>
          <ChipGroup aria-label={`Invalid chips, ${theme}`} invalid defaultValue={["css"]} error="Choose at least two skills.">
            <Chip value="accessibility">Invalid</Chip>
            <Chip value="css">Invalid and chosen</Chip>
          </ChipGroup>
          <ChipGroup aria-label={`Read-only chips, ${theme}`} readOnly defaultValue={["css"]}>
            <Chip value="accessibility">Read only</Chip>
            <Chip value="css">Read only and chosen</Chip>
          </ChipGroup>
        </section>
      ))}
    </div>
  ),
};
