import { Source } from "@storybook/addon-docs/blocks";
import { snippet } from "@/how-it-works/sources";
import "@/how-it-works/how-it-works.css";

interface CodeProps {
  /** The file, from src, such as "components/Switch/Switch.tsx" or "experiments/Bounce/physics.ts" */
  file: string;
  /**
   * A top-level function, constant, interface, or type in it, or in a CSS file, a rule by how it starts (".switch__thumb",
   * "@media (forced-colors: active)"). `>` reaches inside a declaration: "DatePicker > tidy" is `tidy`, declared inside
   * `DatePicker`. Leave it out to show the whole file.
   */
  name?: string;
}

/**
 * A piece of the real source code, read from the file when the page loads, so it can't go out of date.
 * For "How it works" pages.
 */
export function Code({ file, name }: CodeProps) {
  // In a code file, "DatePicker > tidy" is captioned "tidy, inside DatePicker, in …". In CSS, > is part of a selector.
  const path = name && !file.endsWith(".css") ? name.split(">").map((part) => part.trim()) : name ? [name] : [];
  return (
    <figure className="how-code">
      <figcaption className="how-code__caption">
        {path.length > 0 && (
          <>
            <code>{path.at(-1)}</code>
            {path
              .slice(0, -1)
              .reverse()
              .map((outer) => (
                <span key={outer}>
                  , inside <code>{outer}</code>
                </span>
              ))}
            {path.length > 1 ? "," : ""} in{" "}
          </>
        )}
        <code>src/{file}</code>
      </figcaption>
      <Source code={snippet(file, name)} language={file.endsWith(".css") ? "css" : "tsx"} format={false} />
    </figure>
  );
}
