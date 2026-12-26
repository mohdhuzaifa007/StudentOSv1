import "./landscape.mjs";
import { build, context } from "esbuild";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";

const dev = process.argv.includes("--dev");
mkdirSync("dist", { recursive: true });
const assets = [
  "app.webmanifest",
  "icon192.png",
  "icon512.png",
  "favicon.png",
  "maskable.png",
  "ridge.svg",
];
copyFileSync("index.html", "dist/index.html");
copyFileSync("THIRD_PARTY_NOTICES.txt", "dist/THIRD_PARTY_NOTICES.txt");
for (const asset of assets) copyFileSync("public/" + asset, "dist/" + asset);
const options = {
  entryPoints: ["src/main.tsx"],
  outfile: "dist/app.js",
  external: ["/ridge.svg"],
  jsx: "automatic",
  minify: !dev,
  bundle: true,
  sourcemap: dev,
  define: {
    "process.env.NODE_ENV": JSON.stringify(dev ? "development" : "production"),
  },
};
if (dev) {
  const ctx = await context(options);
  await ctx.watch();
  const { port } = await ctx.serve({
    servedir: "dist",
    host: "127.0.0.1",
    port: 5173,
  });
  console.log("StudentOS running at http://127.0.0.1:" + port);
} else {
  for (const file of ["app.css.map", "app.js.map"]) rmSync("dist/" + file, { force: true });
  await build(options);
  const files = ["index.html", "app.js", "app.css", ...assets];
  const worker = readFileSync("public/sw.js", "utf8");
  const hash = createHash("sha256").update(worker);
  for (const path of files) hash.update(readFileSync("dist/" + path));
  writeFileSync(
    "dist/sw.js",
    worker
      .replace("BUILD_ID", hash.digest("hex").slice(0, 16))
      .replace("ASSET_LIST", JSON.stringify(files)),
  );
}
