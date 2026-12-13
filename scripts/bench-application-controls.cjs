// Synthetic page fragments around one recorded, public requisition URL.
// Resolve implementation relative to the working directory for paired replays.
const root = process.cwd() + "/src/lib/pipeline/";
const { resolvePostingIdentity } = require(root + "posting-identity.ts");
const { assessFetchedPage } = require(root + "posting-evidence.ts");
const url = require("../docs/pipeline-2026-12/boards.json").find((row) => row.id === 5225658007).absolute_url;
const expected = resolvePostingIdentity(url);
const link = (href) => '<a href="' + href + '">Apply now</a>';
const button = "<button>Apply now</button>";
const cases = [
  ["different job", link(url.replace("5225658007", "5225658008") + "/apply")],
  ["different employer", link(url.replace("xairatherapeutics", "another") + "/apply")],
  ["other origin", link("https://example.org/apply")],
  ["wrong query", link("/apply?jobId=8888888")],
  ["missing target", link("#application")],
  ["generic link", link("/apply")],
  ["search page", link("/careers/search")],
  ["inert container", "<div inert>" + button + "</div>"],
  ["hidden parent", "<section hidden>" + button + "</section>"],
  ["hidden style", '<div style="display: none">' + button + "</div>"],
  ["disabled group", "<fieldset disabled>" + button + "</fieldset>"],
  ["misleading label", "<button>Apply filters</button>"],
  ["hidden closure", "<div hidden>This job is closed.</div>" + button, "apply_visible"],
  ["inline form", link("#application") + '<form id="application"></form>', "apply_visible"],
  ["same job", link(url + "/apply"), "apply_visible"],
  ["job query", link("/apply?jobId=5225658007"), "apply_visible"],
  ["submit input", '<form><input type="submit" value="Apply now"></form>', "apply_visible"],
  ["explicit closure", "This job is closed." + button, "closed"],
];
let correct = 0;
for (const [name, fragment, want = "ambiguous"] of cases) {
  const body =
    "<h1>Research internship</h1>" + "<p>Research and development program.</p>".repeat(10) + fragment;
  const result = assessFetchedPage({
    expected,
    page: {
      requestedUrl: url,
      finalUrl: url,
      status: 200,
      contentType: "text/html",
      body,
      retrievedAt: "2026-12-12T12:00:00Z",
    },
  });
  const quote = result.gates.applyState.quote;
  if (result.state === want && (want !== "apply_visible" || (quote && result.text.includes(quote))))
    correct++;
  else console.log(name, result.state, "expected", want);
}
console.log("Correct control assessments", correct, "of", cases.length);
if (process.env.CHECK_BENCH && correct !== cases.length) process.exitCode = 1;
