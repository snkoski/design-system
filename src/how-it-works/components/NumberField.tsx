import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/Button";
import { NumberField } from "@/components/NumberField";
import { Inspect } from "@/how-it-works/Inspect";

/* Live demos for NumberField's "How it works" page. They render the real NumberField, so what they show is what ships. */

function problemWith(score: number | null) {
  if (score === null) return "Enter a score.";
  if (score < 0 || score > 100) return "Enter a number from 0 to 100.";
  return undefined;
}

/**
 * A required score from 0 to 100 in a real form that checks itself when the form is submitted, then, after a failed
 * submit, each time it changes, and shows what the form sent. It keeps the form's state here and gives <Inspect> the
 * form itself, so the JSX it shows is the real NumberField and Button.
 */
export function ScoreForm() {
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState<string>();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const raw = String(new FormData(form).get("score") ?? "");
    const problem = problemWith(raw === "" ? null : Number(raw));
    setChecked(true);
    setError(problem);
    if (problem) {
      setSent(undefined);
      // One error: focus goes to its field. It's found by its id rather than a ref, which the JSX would show as an
      // object. Its name is on the hidden input the form submits, not on the one you type in.
      form.querySelector<HTMLInputElement>("#score")?.focus();
      return;
    }
    setSent(`The form sent score=${raw}.`);
  };

  return (
    <Inspect hint="Select Save score while it's empty. Then type 150, and watch the error change. Then press the Decrease button, which goes to 100, and save it.">
      <form className="grid justify-items-start gap-3" noValidate onSubmit={submit}>
        <NumberField
          className="w-full"
          id="score"
          label="Score"
          name="score"
          min={0}
          max={100}
          step={5}
          required
          description="From 0 to 100."
          invalid={error !== undefined}
          error={error}
          onValueChange={(score) => {
            if (checked) setError(problemWith(score));
          }}
        />
        <Button type="submit" variant="secondary">
          Save score
        </Button>
        <output>{sent}</output>
      </form>
    </Inspect>
  );
}
