// `npm run check-content`: checks every question, topic, mark scheme and solution file, and lists any mistakes.
// It doesn't run the tests against the solutions; `npm test` does that.
import { loadContent } from "./content.mjs";

const content = loadContent(process.cwd(), { withSolutions: true });
if (content.errors.length) {
  console.error(`Found ${content.errors.length} problem(s) in the content files:\n`);
  for (const error of content.errors) console.error(`  - ${error}`);
  process.exit(1);
}
const embargoed = content.questions.filter((q) => q.embargoed).length;
console.log(
  `Content OK: ${content.questions.length} question(s) in ${content.topics.length} topic(s) and ${content.exams.length} exam(s)` +
    (embargoed ? `, ${embargoed} embargoed (kept out of the site).` : "."),
);
