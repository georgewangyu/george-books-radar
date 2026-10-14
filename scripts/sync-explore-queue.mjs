import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { resolveSource } from "./source-config.mjs";

const root = process.cwd();
const sourcePath = resolveSource("exploreQueuePath", ["BOOKS_EXPLORE_QUEUE", "GEORGESBOOKS_EXPLORE_QUEUE"], root);
const outputPath = path.join(root, "data", "explore-queue.json");
const checkOnly = process.argv.includes("--check");

function extractExportBlock(markdown) {
  const section = markdown.match(
    /(?:^|\n)## Public Explore Queue Export\s*\n([\s\S]*?)(?=\n## |$)/,
  )?.[1];

  if (!section) {
    throw new Error("Missing ## Public Explore Queue Export section");
  }

  const block = section.match(/```json\s*\n([\s\S]*?)\n```/i)?.[1];

  if (!block) {
    throw new Error("Missing fenced json block in Public Explore Queue Export");
  }

  return JSON.parse(block);
}

function validateQueue(queue) {
  if (!Array.isArray(queue) || queue.length === 0) {
    throw new Error("Explore queue must be a non-empty array");
  }

  const ids = new Set();
  const errors = [];

  for (const [index, item] of queue.entries()) {
    const label = item?.id || `item ${index + 1}`;

    for (const field of ["id", "title", "author", "tab", "lane", "reason", "readFor"]) {
      if (typeof item?.[field] !== "string" || item[field].trim().length === 0) {
        errors.push(`${label} missing ${field}`);
      }
    }

    if (item?.tab !== "general" && item?.tab !== "sci-fi") {
      errors.push(`${label} has invalid tab: ${item?.tab}`);
    }

    if (ids.has(item?.id)) {
      errors.push(`${label} duplicates id`);
    }

    ids.add(item?.id);
  }

  if (errors.length > 0) {
    throw new Error(errors.join("\n"));
  }
}

const markdown = await readFile(sourcePath, "utf8");
const queue = extractExportBlock(markdown);

validateQueue(queue);

const output = `${JSON.stringify(queue, null, 2)}\n`;

if (checkOnly) {
  const current = await readFile(outputPath, "utf8");

  if (current !== output) {
    throw new Error(`${path.relative(root, outputPath)} is out of sync with ${sourcePath}`);
  }

  console.log(`Explore queue is in sync: ${path.relative(root, outputPath)}`);
} else {
  await writeFile(outputPath, output);
  console.log(`Wrote ${queue.length} explore queue items to ${path.relative(root, outputPath)}`);
}
