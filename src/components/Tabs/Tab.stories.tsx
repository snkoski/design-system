import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "@/components/Badge";
import { Tab } from "@/components/Tabs/Tab";
import { TabList } from "@/components/Tabs/TabList";
import { TabPanel } from "@/components/Tabs/TabPanel";
import { Tabs } from "@/components/Tabs/Tabs";

/**
 * A Tab only works in a TabList inside Tabs, so stories render it after an "Overview" tab, with a panel for each,
 * unless they bring their own Tabs.
 */
const inTabs: Decorator = (Story, { parameters }) =>
  parameters.ownTabs ? (
    <Story />
  ) : (
    <div className="flex justify-center pt-8">
      <div className="w-lg max-w-full">
        <Tabs defaultValue="overview">
          <TabList aria-label="Application">
            <Tab value="overview">Overview</Tab>
            <Story />
          </TabList>
          <TabPanel value="overview">Senior product designer at a 40-person team. Applied Nov 12, 2026.</TabPanel>
          <TabPanel value="notes">Call with the hiring manager on Friday at 2 pm.</TabPanel>
        </Tabs>
      </div>
    </div>
  );

const meta = {
  title: "Components/Tab",
  component: Tab,
  parameters: { layout: "padded" },
  decorators: [inTabs],
  args: {
    value: "notes",
    children: "Notes",
    disabled: false,
  },
  argTypes: {
    ref: { control: false },
    value: { control: false },
    children: { control: "text" },
  },
} satisfies Meta<typeof Tab>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Change the second tab's label, or disable it, in the Controls panel. Pick it to show its panel. */
export const Playground: Story = {};

/** Selected, not selected, disabled, and a selected tab that's disabled. */
export const States: Story = {
  parameters: { ownTabs: true },
  render: () => (
    <div className="flex justify-center pt-8">
      <div className="grid w-lg max-w-full gap-8">
        <Tabs defaultValue="overview">
          <TabList aria-label="Application">
            <Tab value="overview">Overview</Tab>
            <Tab value="notes">Notes</Tab>
            <Tab value="files" disabled>
              Files
            </Tab>
          </TabList>
          <TabPanel value="overview">Overview is selected; Notes isn't; Files is disabled.</TabPanel>
          <TabPanel value="notes">Call on Friday.</TabPanel>
          <TabPanel value="files">Resume and cover letter.</TabPanel>
        </Tabs>
        <Tabs defaultValue="files">
          <TabList aria-label="Archived application">
            <Tab value="overview">Overview</Tab>
            <Tab value="files" disabled>
              Files
            </Tab>
          </TabList>
          <TabPanel value="overview">Senior product designer.</TabPanel>
          <TabPanel value="files">Files is selected and disabled: the files were deleted with the application.</TabPanel>
        </Tabs>
      </div>
    </div>
  ),
};

/** A count, with a Badge. Screen readers read it as part of the tab's name: "Notes 3". */
export const WithBadge: Story = {
  args: {
    children: (
      <>
        Notes <Badge>3</Badge>
      </>
    ),
  },
};

/** A label longer than the row wraps inside its tab, which grows taller; the other tabs keep their height. */
export const LongLabel: Story = {
  parameters: { ownTabs: true },
  render: () => (
    <div className="flex justify-center pt-8">
      <div className="w-64">
        <Tabs defaultValue="overview">
          <TabList aria-label="Application">
            <Tab value="overview">Overview</Tab>
            <Tab value="questions">Questions for the hiring manager</Tab>
          </TabList>
          <TabPanel value="overview">Senior product designer.</TabPanel>
          <TabPanel value="questions">How big is the team, and who would I work with most?</TabPanel>
        </Tabs>
      </div>
    </div>
  ),
};

/** A tab's states in all three themes at once. Chromatic snapshots this one. */
export const AllThemes: Story = {
  parameters: { layout: "fullscreen", ownTabs: true },
  render: () => (
    <div className="grid">
      {(["light", "dark", "hotdog"] as const).map((theme) => (
        <section key={theme} data-theme={theme} className="grid gap-4 p-8" style={{ background: "var(--bg)", color: "var(--ink)" }}>
          <h2 className="text-label">{theme === "hotdog" ? "Hot dog" : theme}</h2>
          <div className="w-lg max-w-full">
            <Tabs defaultValue="overview">
              <TabList aria-label="Application">
                <Tab value="overview">Overview</Tab>
                <Tab value="notes">
                  Notes <Badge>3</Badge>
                </Tab>
                <Tab value="files" disabled>
                  Files
                </Tab>
                <Tab value="questions">Questions for the hiring manager</Tab>
              </TabList>
              <TabPanel value="overview">Senior product designer at a 40-person team.</TabPanel>
              <TabPanel value="notes">Call on Friday.</TabPanel>
              <TabPanel value="files">Resume and cover letter.</TabPanel>
              <TabPanel value="questions">How big is the team?</TabPanel>
            </Tabs>
          </div>
        </section>
      ))}
    </div>
  ),
};
