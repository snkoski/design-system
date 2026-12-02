import { useCallback, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/Button";
import { ErrorSummary } from "@/components/ErrorSummary";
import type { ErrorSummaryHandle, ErrorSummaryItem } from "@/components/ErrorSummary";
import { Input } from "@/components/Input";
import { Radio, RadioGroup } from "@/components/RadioGroup";
import { Inspect } from "@/how-it-works/Inspect";

/* Live demos for ErrorSummary's "How it works" page. They render the real ErrorSummary, styled by the real
   error-summary.css. Nothing shows until the form is sent, so the page doesn't move focus when it loads. */

/**
 * A form that checks itself when sent: the summary keeps the errors from the last submit, while the errors next to
 * the fields re-check as they change, and every failed submit calls focus().
 */
export function Sending() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [contact, setContact] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [items, setItems] = useState<ErrorSummaryItem[]>([]);
  const summary = useRef<ErrorSummaryHandle | null>(null);
  // A callback ref rather than the ref object itself, so the JSX on the page shows ref={…}, not the handle's contents
  const setSummary = useCallback((handle: ErrorSummaryHandle | null) => {
    summary.current = handle;
  }, []);

  const check = () => {
    const found: ErrorSummaryItem[] = [];
    if (!name.trim()) found.push({ id: "demo-name", message: "Enter your full name." });
    if (!/^\S+@\S+\.\S+$/.test(email)) found.push({ id: "demo-email", message: "Enter an email address like name@example.com." });
    if (!contact) found.push({ id: "demo-contact", message: "Choose how we should contact you." });
    return found;
  };
  const errorFor = (id: string) => (sent ? check().find((item) => item.id === id)?.message : undefined);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(true);
    setItems(check());
    summary.current?.focus();
  };

  return (
    <Inspect hint='Press "Save details" with nothing filled in. Fill in one field, and the summary stays as it was until you send again. With one error left, no summary shows and focus goes to that field.'>
      <form noValidate onSubmit={handleSubmit} className="grid max-w-96 gap-6">
        <ErrorSummary ref={setSummary} items={items} />
        <Input label="Full name" id="demo-name" value={name} onValueChange={setName} invalid={!!errorFor("demo-name")} error={errorFor("demo-name")} />
        <Input
          label="Email"
          id="demo-email"
          type="email"
          value={email}
          onValueChange={setEmail}
          invalid={!!errorFor("demo-email")}
          error={errorFor("demo-email")}
        />
        <RadioGroup
          label="How should we contact you?"
          id="demo-contact"
          value={contact}
          onValueChange={setContact}
          invalid={!!errorFor("demo-contact")}
          error={errorFor("demo-contact")}
        >
          <Radio value="email">Email</Radio>
          <Radio value="phone">Phone</Radio>
        </RadioGroup>
        <div>
          <Button type="submit">Save details</Button>
        </div>
      </form>
    </Inspect>
  );
}
