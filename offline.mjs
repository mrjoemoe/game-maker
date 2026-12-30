import { readFileSync, writeFileSync } from "node:fs";
const read = (url) => readFileSync("dist" + url, "utf8");
const html = read("/index.html")
  .replace(
    /<script [^>]*src="([^"]+)"><\/script>/,
    (_, url) =>
      '<script type="module">' +
      read(url).replaceAll(/<\/script/gi, "<\\/script") +
      "</script>",
  )
  .replace(/<link rel="stylesheet" [^>]*href="([^"]+)">/, (_, url) => {
    const css = read(url).replace(
      /url\(["']?(\/[^"')]+)["']?\)/g,
      (_, path) => {
        const mime = path.endsWith(".woff2") ? "font/woff2" : "image/png";
        return (
          "url(data:" +
          mime +
          ";base64," +
          readFileSync("dist" + path).toString("base64") +
          ")"
        );
      },
    );
    return "<style>" + css + "</style>";
  });
writeFileSync("dist/The-Thirteenth-Bell.html", html);
