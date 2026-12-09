import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import { Tab } from "@/components/Tabs/Tab";
import { TabList } from "@/components/Tabs/TabList";
import { TabPanel } from "@/components/Tabs/TabPanel";
import { Tabs } from "@/components/Tabs/Tabs";

/** A TabList only works inside Tabs, so stories render it in one, with a panel for each tab, unless they bring their own. */
const inTabs: Decorator = (Story, { parameters }) =>
  parameters.ownTabs ? (
    <Story />
  ) : (
    <div className="flex justify-center pt-8">
      <div className="w-lg max-w-full">
        <Tabs defaultValue="overview">
          <Story />
          <TabPanel value="overview">Senior product designer at a 40-person team. Applied Nov 12, 2026.</TabPanel>
          <TabPanel value="notes">Call with the hiring manager on Friday at 2 pm.</TabPanel>
          <TabPanel value="files">Resume and cover letter.</TabPanel>
        </Tabs>
      </div>
    </div>
  );

function Row() {
  return (
    <>
      <Tab value="overview">Overview</Tab>
      <Tab value="notes">Notes</Tab>
      <Tab value="files">Files</Tab>
    </>
  );
}

const meta = {
  title: "Components/Tab list",
  component: TabList,
  parameters: { layout: "padded" },
  decorators: [inTabs],
  args: {
    "aria-label": "Application",
    children: <Row />,
  },
  argTypes: {
    ref: { control: false },
    children: { control: false },
  },
} satisfies Meta<typeof TabList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The row of tabs, with the line under it. Change its name for screen readers in the Controls panel. */
export const Playground: Story = {};

/** The row in all three themes at once. Chromatic snapshots this one. */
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
                <Row />
              </TabList>
              <TabPanel value="overview">Senior product designer.</TabPanel>
              <TabPanel value="notes">Call with the hiring manager on Friday at 2 pm.</TabPanel>
              <TabPanel value="files">Resume and cover letter.</TabPanel>
            </Tabs>
          </div>
        </section>
      ))}
    </div>
  ),
};
