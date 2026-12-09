import { useState } from "react";
import { Checkbox } from "@/components/Checkbox";
import { Tab, TabList, TabPanel, Tabs } from "@/components/Tabs";
import { Inspect } from "@/how-it-works/Inspect";

/* Live demos for Tabs' "How it works" page. They render the real components, so what they show is what runs. */

/**
 * Tabs controlled by the demo, so the selected tab shows in the JSX: pick tabs, use the arrow keys, and disable one,
 * and watch aria-selected on each tab and hidden and inert on each panel.
 */
export function Parts() {
  const [value, setValue] = useState("notes");
  const [filesDisabled, setFilesDisabled] = useState(false);
  return (
    <Inspect
      hint="Pick tabs, or Tab to the row and use the arrow keys. Watch aria-selected on each tab, and hidden and inert on each panel."
      controls={
        <Checkbox checked={filesDisabled} onCheckedChange={setFilesDisabled}>
          Disable the Files tab
        </Checkbox>
      }
    >
      <Tabs value={value} onValueChange={setValue} className="max-w-md">
        <TabList aria-label="Application">
          <Tab value="overview">Overview</Tab>
          <Tab value="notes">Notes</Tab>
          <Tab value="files" disabled={filesDisabled}>
            Files
          </Tab>
        </TabList>
        <TabPanel value="overview">Senior product designer, applied Nov 12.</TabPanel>
        <TabPanel value="notes">Call with the hiring manager on Friday.</TabPanel>
        <TabPanel value="files">Resume and cover letter.</TabPanel>
      </Tabs>
    </Inspect>
  );
}
