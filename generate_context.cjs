// Finds files that use the code changed in this MR and saves the lines to mr_context.txt.
// Runs only in GitLab CI. It is not part of the app build or production.
const { Project, Node } = require("ts-morph");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const ROOT = fs.realpathSync(process.env.CI_PROJECT_DIR || process.cwd());
const BASE = process.env.CI_MERGE_REQUEST_DIFF_BASE_SHA;
const SRC = process.env.CONTEXT_SRC_DIR || "src";
const LINES_AROUND = 5;
const MAX_FILES = 15;
const MAX_CHARS = 24000;

if (!BASE) throw new Error("CI_MERGE_REQUEST_DIFF_BASE_SHA is missing. Run this in a merge request pipeline.");

const rel = (p) => path.relative(ROOT, p).split(path.sep).join("/");

// 1. Files changed in the MR (deleted files are listed but cannot be analysed)
const changed = execFileSync("git", ["-C", ROOT, "diff", "--name-only", "-z", BASE, "HEAD"], { encoding: "utf8" })
  .split("\0").filter(Boolean);
const changedSet = new Set(changed);

// 2. Load the source code, with import shortcuts from tsconfig/jsconfig if there is one
const configPath = ["tsconfig.app.json", "tsconfig.json", "jsconfig.json"]
  .map((f) => path.join(ROOT, f)).find((f) => fs.existsSync(f));
const project = new Project({
  ...(configPath ? { tsConfigFilePath: configPath } : {}),
  skipAddingFilesFromTsConfig: true,
  compilerOptions: { allowJs: true, jsx: 4, ...(configPath ? {} : { module: 99, moduleResolution: 100 }) },
});
project.addSourceFilesAtPaths(`${ROOT.split(path.sep).join("/")}/${SRC}/**/*.{js,jsx,ts,tsx}`);

// 3. Find where each changed file's exports are used
const uses = new Map(); // file -> { lines, from }
const addUse = (file, line, from) => {
  const name = rel(file.getFilePath());
  if (changedSet.has(name)) return;
  if (!uses.has(name)) uses.set(name, { file, lines: new Set(), from: new Set() });
  uses.get(name).lines.add(line);
  uses.get(name).from.add(from);
};

for (const name of changed) {
  const file = project.getSourceFile(path.join(ROOT, name));
  if (!file) continue;
  for (const declarations of file.getExportedDeclarations().values()) {
    for (const d of declarations) {
      if (!Node.isReferenceFindable(d)) continue;
      for (const ref of d.findReferencesAsNodes()) addUse(ref.getSourceFile(), ref.getStartLineNumber(), name);
    }
  }
  for (const literal of file.getReferencingNodesInOtherSourceFiles()) {
    addUse(literal.getSourceFile(), literal.getStartLineNumber(), name);
  }
}

// 4. Write only the lines around each use
const out = ["FILES THAT USE THE CODE CHANGED IN THIS MR", "", "Changed files:", ...changed.map((f) => `- ${f}`)];
const found = [...uses.entries()].sort(([a], [b]) => a.localeCompare(b));
for (const [name, { file, lines, from }] of found.slice(0, MAX_FILES)) {
  const code = file.getFullText().split(/\r?\n/);
  const show = new Set();
  for (const l of lines) {
    for (let i = Math.max(1, l - LINES_AROUND); i <= Math.min(code.length, l + LINES_AROUND); i++) show.add(i);
  }
  out.push("", `--- FILE: ${name} (uses ${[...from].join(", ")}) ---`);
  let previous = 0;
  for (const i of [...show].sort((a, b) => a - b)) {
    if (previous && i > previous + 1) out.push("...");
    out.push(`${i}: ${code[i - 1]}`);
    previous = i;
  }
}
if (!found.length) out.push("", "No other files use the changed code.");
if (found.length > MAX_FILES) out.push("", `${found.length - MAX_FILES} more file(s) not shown.`);

fs.writeFileSync(path.join(ROOT, "mr_context.txt"), out.join("\n").slice(0, MAX_CHARS));
console.log(`Found ${found.length} related file(s):`);
found.forEach(([name]) => console.log(`- ${name}`));
