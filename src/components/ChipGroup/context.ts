import { createContext } from "react";

/** What a ChipGroup tells the chips inside it. */
export interface ChipGroupContextValue {
  readOnly: boolean;
}

export const ChipGroupContext = createContext<ChipGroupContextValue | null>(null);
