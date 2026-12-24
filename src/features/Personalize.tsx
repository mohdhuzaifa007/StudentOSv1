import type { Item } from "../utils/model";

type Props = {
  workspace: Item;
  name: string;
  close: () => void;
  save: (name: string, workspace: Item) => void;
};

export default function Personalize({ workspace, name, close, save }: Props) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const input = new FormData(event.currentTarget);
        const read = (key: string) => String(input.get(key) ?? "").trim();
        save(read("name"), {
          ...workspace,
          title: read("title") || "My workspace",
          org: read("org"),
          term: read("term"),
        });
      }}
    >
      <p>These details and your study records stay in this browser.</p>
      <div className="fields">
        <label>
          Display name
          <input
            name="name"
            defaultValue={name}
            maxLength={50}
            placeholder="Student"
          />
        </label>
        <label>
          Programme
          <input
            name="title"
            defaultValue={
              workspace.title === "My workspace" ? "" : workspace.title
            }
            maxLength={80}
            placeholder="My degree"
          />
        </label>
        <label>
          Institution (optional)
          <input
            name="org"
            defaultValue={workspace.org}
            maxLength={100}
            placeholder="University or school"
          />
        </label>
        <label>
          Current term
          <input
            name="term"
            defaultValue={workspace.term}
            maxLength={50}
            placeholder="Semester 1"
          />
        </label>
      </div>
      <div className="actions">
        <button type="button" className="btn" onClick={close}>
          Cancel
        </button>
        <button type="submit" className="primary">
          Save
        </button>
      </div>
    </form>
  );
}
