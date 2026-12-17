const fs = require("fs");
const path = require("path");

const ROOT_DIR = path.join(process.cwd(), "frontend");

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath);
    } else if (entry.isFile() && entry.name.endsWith(".ejs")) {
      updateFile(fullPath);
    }
  }
}

function updateFile(filePath) {
  let content = fs.readFileSync(filePath, "utf8");
  const baseName = path.basename(filePath, ".ejs");
  const relDir = path.relative(ROOT_DIR, path.dirname(filePath)).replace(/\\/g, "/");

  // 1. Relative CSS link in matching subfolder (e.g., admin/praccss.ejs -> /admin/praccss.css)
  if (relDir) {
    const cssRegex = new RegExp(`href=["'](?:\\.?\\/)?${baseName}\\.css["']`, "g");
    content = content.replace(cssRegex, `href="/${relDir}/${baseName}.css"`);
  }

  // 2. Ensure /images/... has a leading slash and hyphens instead of spaces
  content = content.replace(/src=["'](?!\/|https?:\/\/)images\/([^"']+)["']/g, (_, imgName) => {
    return `src="/images/${imgName.replace(/\s+/g, "-")}"`;
  });
  content = content.replace(/src=["']\/images\/([^"']*\s+[^"']*)["']/g, (_, imgName) => {
    return `src="/images/${imgName.replace(/\s+/g, "-")}"`;
  });

  // 3. Adjust top-level partials/ includes inside subfolders to ../partials/
  if (relDir && relDir !== "partials") {
    content = content.replace(/include\((['"])partials\//g, "include($1../partials/");
  }

  fs.writeFileSync(filePath, content, "utf8");
  console.log("Updated:", path.relative(process.cwd(), filePath));
}

walk(ROOT_DIR);