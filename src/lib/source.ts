import { docs } from "@/.source";
import { loader } from "fumadocs-core/source";

const raw = docs.toFumadocsSource();
const resolvedFiles =
  typeof raw.files === "function"
    ? (raw.files as unknown as () => typeof raw.files)()
    : raw.files;

export const source = loader({
  baseUrl: "/",
  source: {
    files: resolvedFiles,
  },
});
