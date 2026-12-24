import { withoutLegacyExamples } from "../utils/examples";
import { useState, useRef, useEffect } from "react";
import { Item, Data, emptyWorkspace, merge } from "../utils/model";

const key = "studentos.web.v1";
export async function saveFile(file: Blob, name: string) {
  const url = URL.createObjectURL(file),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 40000);
}
export async function asset(
  owner: string,
  id: string,
  method = "GET",
  file?: File,
) {
  return await new Promise<Blob | undefined>((resolve, reject) => {
    const open = indexedDB.open("studentos-files", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("assets");
    open.onerror = () => reject(Error("File storage unavailable"));
    open.onsuccess = () => {
      const tx = open.result.transaction("assets", "readwrite"),
        store = tx.objectStore("assets"),
        assetId = owner + "/" + id;
      const op =
        method === "DELETE"
          ? store.delete(assetId)
          : file
            ? store.put(file, assetId)
            : store.get(assetId);
      tx.oncomplete = () => {
        open.result.close();
        resolve(method === "GET" ? op.result : undefined);
      };
      tx.onabort = () => reject(Error("Check available device storage."));
    };
  });
}
function read(raw = localStorage.getItem(key)): Data {
  return raw ? withoutLegacyExamples(JSON.parse(raw)) : emptyWorkspace();
}
export function useRecords() {
  const [data, set] = useState(read),
    current = useRef(data);
  useEffect(() => {
    const refresh = (e: StorageEvent) => {
      if (e.key === key && e.newValue) {
        current.current = merge(
          current.current,
          Object.values(read(e.newValue)),
        );
        set(current.current);
      }
    };
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);
  function change(...items: Item[]) {
    const next = merge(current.current, Object.values(read()));
    const deletedFiles: string[] = [];
    for (const item of items) {
      if (item.deleted && item.purgeFile) deletedFiles.push(item.purgeFile);
      next[item.id] = {
        ...item,
        stamp: Math.max(
          Date.now() * 1000 + Math.floor(Math.random() * 999),
          (next[item.id]?.stamp || 0) + 1,
        ),
      };
    }
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      alert("Storage full. Export your data before continuing.");
      return;
    }
    current.current = next;
    set(next);
    for (const id of deletedFiles)
      if (!Object.values(next).some((r) => !r.deleted && r.fileId === id))
        asset("guest", id, "DELETE").catch(() =>
          alert("Could not remove attachment."),
        );
  }
  return {
    data,
    change,
    status: "Local workspace",
    owner: "guest",
  };
}
