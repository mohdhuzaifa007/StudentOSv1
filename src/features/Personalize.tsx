import type { Item } from "../utils/model";

type Props = {
  workspace: Item;
  name: string;
  close: () => void;
  save: (name: string, workspace: Item) => void;
};

export default function Personalize({ workspace, name, close, save }: Props) {
  const label = (value: string, example: string) =>
    value === example ? "" : value;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const input = new FormData(event.currentTarget);
        const read = (key: string) => String(input.get(key) ?? "").trim();
        save(read("name") || "Student", {
          ...workspace,
          title: read("title") || "My degree",
          org: read("org"),
          term: read("term") || "Semester 1",
          ...(workspace.exampleGrades
            ? { points: 0, credits: 0, exampleGrades: false }
            : {}),
        });
      }}
    >
      <p>
        Replace the fictional semester with your own. Your entries and any
        subjects they use will stay in this browser.
      </p>
      <div className="fields">
        <label>
          Display name
          <input
            name="name"
            defaultValue={label(name, "Ari")}
            maxLength={50}
            placeholder="Student"
          />
        </label>
        <label>
          Programme
          <input
            name="title"
            defaultValue={label(workspace.title, "Liberal Arts")}
            maxLength={80}
            placeholder="My degree"
          />
        </label>
        <label>
          Institution (optional)
          <input
            name="org"
            defaultValue={label(workspace.org, "Westbridge")}
            maxLength={100}
            placeholder="University or school"
          />
        </label>
        <label>
          Current term
          <input
            name="term"
            defaultValue={label(workspace.term, "Semester VI")}
            maxLength={50}
            placeholder="Semester 1"
          />
        </label>
      </div>
      <div className="actions">
        <button type="button" className="btn" onClick={close}>
          Keep sample
        </button>
        <button type="submit" className="primary">
          Clear examples
        </button>
      </div>
    </form>
  );
}
