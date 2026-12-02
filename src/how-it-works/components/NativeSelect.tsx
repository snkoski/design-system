import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/Button";
import { NativeSelect } from "@/components/NativeSelect";
import type { NativeSelectGroup, NativeSelectOption } from "@/components/NativeSelect";
import { Inspect } from "@/how-it-works/Inspect";

/* Live demos for NativeSelect's "How it works" page. They render the real NativeSelect, so what they show is what ships. */

const statuses: (NativeSelectOption | NativeSelectGroup)[] = [
  { value: "saved", label: "Saved" },
  {
    label: "In progress",
    options: [
      { value: "applied", label: "Applied" },
      { value: "interview", label: "Interview" },
    ],
  },
  {
    label: "Closed",
    options: [
      { value: "offer", label: "Offer" },
      { value: "rejected", label: "Rejected" },
      { value: "ghosted", label: "No reply", disabled: true },
    ],
  },
];

/**
 * A required status field in a real form that checks itself when the form is submitted, then, after a failed submit,
 * each time it changes, and shows what the form sent. It keeps the form's state here and gives <Inspect> the form
 * itself, so the JSX it shows is the real NativeSelect and Button, with its options.
 */
export function StatusForm() {
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState<string>();
  const problemWith = (status: string) => (status === "" ? "Choose a status." : undefined);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const status = String(new FormData(form).get("status") ?? "");
    const problem = problemWith(status);
    setChecked(true);
    setError(problem);
    if (problem) {
      setSent(undefined);
      // One error: focus goes to its field. It's found by its name rather than a ref, which the JSX would show as an object.
      (form.elements.namedItem("status") as HTMLSelectElement | null)?.focus();
      return;
    }
    setSent(`The form sent status=${status}.`);
  };

  return (
    <Inspect hint="Select Save status while the placeholder is chosen. Then choose a status, and watch the error go. Then save it.">
      <form className="grid justify-items-start gap-3" noValidate onSubmit={submit}>
        <NativeSelect
          className="w-full"
          label="Status"
          name="status"
          options={statuses}
          placeholder="Choose a status"
          required
          description="Where the application stands."
          invalid={error !== undefined}
          error={error}
          onValueChange={(status) => {
            if (checked) setError(problemWith(status));
          }}
        />
        <Button type="submit" variant="secondary">
          Save status
        </Button>
        <output>{sent}</output>
      </form>
    </Inspect>
  );
}
