// The site's content, made at build time from /content by the plugin in vite.config.ts.
declare module "virtual:content" {
  const content: import("./types").ContentBundle;
  export default content;
}
