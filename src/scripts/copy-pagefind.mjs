import { cp, access, mkdir } from "node:fs/promises";

const source = "dist/client/pagefind";
const destination = ".vercel/output/static/pagefind";

try {
  await access(source);
  await mkdir(".vercel/output/static", {
    recursive: true,
  });

  await cp(source, destination, {
    recursive: true,
    force: true,
  });

  console.log("Pagefind files copied successfully!");
} catch (error) {
  console.error("Failed to copy Pagefind:", error);
  process.exit(1);
}
