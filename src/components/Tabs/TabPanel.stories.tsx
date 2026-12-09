import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/Button";
import { Tab } from "@/components/Tabs/Tab";
import { TabList } from "@/components/Tabs/TabList";
import { TabPanel } from "@/components/Tabs/TabPanel";
import { Tabs } from "@/components/Tabs/Tabs";

/** A TabPanel only works inside Tabs, so stories render it under a row of tabs, unless they bring their own. */
const inTabs: Decorator = (Story, { parameters }) =>
  parameters.ownTabs ? (
    <Story />
  ) : (
    <div className="flex justify-center pt-8">
      <div className="w-lg max-w-full">
        <Tabs defaultValue="notes">
          <TabList aria-label="Application">
            <Tab value="overview">Overview</Tab>
            <Tab value="notes">Notes</Tab>
          </TabList>
          <TabPanel value="overview">Senior product designer at a 40-person team. Applied Nov 12, 2026.</TabPanel>
          <Story />
        </Tabs>
      </div>
    </div>
  );

const meta = {
  title: "Components/Tab panel",
  component: TabPanel,
  parameters: { layout: "padded" },
  decorators: [inTabs],
  args: {
    value: "notes",
    children: "Call with the hiring manager on Friday at 2 pm. Ask about the design team's size.",
  },
  argTypes: {
    ref: { control: false },
    value: { control: false },
    children: { control: "text" },
  },
} satisfies Meta<typeof TabPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The Notes tab's panel. Change its words in the Controls panel. Tab past the tabs to reach it. */
export const Playground: Story = {};

/** A panel in all three themes at once, holding words and a button. Chromatic snapshots this one. */
export const AllThemes: Story = {
  parameters: { layout: "fullscreen", ownTabs: true },
  render: () => (
    <div className="grid">
      {(["light", "dark", "hotdog"] as const).map((theme) => (
        <section key={theme} data-theme={theme} className="grid gap-4 p-8" style={{ background: "var(--bg)", color: "var(--ink)" }}>
          <h2 className="text-label">{theme === "hotdog" ? "Hot dog" : theme}</h2>
          <div className="w-lg max-w-full">
            <Tabs defaultValue="notes">
              <TabList aria-label="Application">
                <Tab value="overview">Overview</Tab>
                <Tab value="notes">Notes</Tab>
              </TabList>
              <TabPanel value="overview">Senior product designer.</TabPanel>
              <TabPanel value="notes">
                <div className="grid justify-items-start gap-3">
                  <p className="m-0">Call with the hiring manager on Friday at 2 pm.</p>
                  <Button variant="secondary" size="sm">
                    Add note
                  </Button>
                </div>
              </TabPanel>
            </Tabs>
          </div>
        </section>
      ))}
    </div>
  ),
};
