export default {
  id: "hunt-with-kql",
  num: 22,
  domain: "posture",
  layout: "code",
  title: "Hunt failed sign-ins",
  tagline: "A short KQL query: filter, group, count, sort.",
  brief:
    "Tailwind's analyst suspects password guessing against Windows servers. Sentinel collects their Security events, so write a query that lists accounts with many failed sign-ins in the last day.",
  requirements: [
    "Use the Windows Security events, event ID 4625 (failed logon)",
    "Look only at the last 24 hours",
    "Count failures per account",
    "Keep only accounts with more than 10 failures",
  ],
  lang: "kql",
  code: `// Failed Windows logons, last day
{{table}}
| where TimeGenerated > {{ago}}
| where EventID == 4625
| {{summ}} Failures = {{cnt}}
    {{by}} Account
| {{where}} Failures > 10
| sort by Failures desc`,
  nodes: [
    { id: "table", role: "Table name", hint: "The table that holds Windows Security events collected by the Azure Monitor Agent." },
    { id: "ago", role: "Time window", hint: "A function that gives a point in time one day before now." },
    { id: "summ", role: "Group operator", hint: "Collapses many rows into one row per group, using an aggregation." },
    { id: "cnt", role: "Aggregation", hint: "Returns how many rows are in each group." },
    { id: "by", role: "Group keyword", hint: "Names the column to group on, so there is one row per account." },
    { id: "where", role: "Row filter", hint: "Keeps only the rows that match a condition, here on the computed count." },
  ],
  cards: {
    "t-securityevent": { short: "SecurityEvent", what: "Table for Windows Security events collected by the Azure Monitor Agent.", code: true },
    "t-ago": { short: "ago(1d)", what: "The time exactly one day before now.", code: true },
    "t-summarize": { short: "summarize", what: "Groups rows and computes aggregates such as count().", code: true },
    "t-count": { short: "count()", what: "Aggregation that returns the number of rows in a group.", code: true },
    "t-by": { short: "by", what: "Names the column or columns to group on in a summarize.", code: true },
    "t-where": { short: "where", what: "Keeps only the rows for which a condition is true.", code: true },
    "t-project": { short: "project", what: "Chooses which columns to return. Does not group or count rows.", code: true },
    "t-signinlogs": { short: "SigninLogs", what: "Table for Microsoft Entra ID sign-ins, not Windows Security events.", code: true },
    "t-take": { short: "take", what: "Returns any N rows, with no order and no filtering.", code: true },
  },
  slots: {
    table: "t-securityevent",
    ago: "t-ago",
    summ: "t-summarize",
    cnt: "t-count",
    by: "t-by",
    where: "t-where",
  },
  notes: {
    table: "SecurityEvent holds Windows Security events, such as event 4625, from the Security Events via AMA connector.",
    ago: "ago(1d) is one day before now. Compared with TimeGenerated it limits the query to the last 24 hours.",
    summ: "summarize groups the rows and computes an aggregate for each group.",
    cnt: "count() counts the rows in each group, here the failed logons per account.",
    by: "The by clause sets the grouping column. Without it you get one total for all rows.",
    where: "The Failures column exists only after summarize, so this where filters the grouped results.",
  },
  decoys: [
    { card: "t-project", why: "project only picks columns to return. It cannot group or count, so there would be no Failures column." },
    { card: "t-signinlogs", why: "SigninLogs holds Microsoft Entra ID sign-ins. Windows Security events such as 4625 are in SecurityEvent." },
    { card: "t-take", why: "take returns arbitrary rows. It does not filter on a condition, and it cannot find accounts above a threshold." },
  ],
  trap: "Windows logon failures live in SecurityEvent. SigninLogs is Microsoft Entra ID. And you need summarize to count, not project.",
  takeaways: [
    "where filters rows. summarize ... by groups them.",
    "ago(1d) with TimeGenerated means the last 24 hours.",
    "Filter on a computed count after summarize, not before.",
  ],
  curveballs: [
    {
      twist: "The analyst must now look at the last 7 days instead.",
      affects: ["ago"],
      answer: "Only the time window changes: use ago(7d). The table, grouping and filter stay the same. A wider window reads more data, so the query runs longer.",
    },
    {
      twist: "The same hunt must now cover Microsoft Entra ID sign-ins instead of Windows Security events.",
      affects: ["table"],
      answer: "The table becomes SigninLogs. Its fields differ from SecurityEvent, so the failure filter and the account column change too. Sign-in logs need Entra ID P1 or P2 to be collected.",
    },
  ],
  review: [
    {
      node: "summ",
      text: "The analyst writes | project Account, count() to get failures per account.",
      flaw: { why: "project only selects columns. Counting rows per group needs summarize.", fix: "Use summarize Failures = count() by Account." },
    },
    {
      node: "table",
      text: "The query starts from SigninLogs to find failed Windows logons.",
      flaw: { why: "SigninLogs holds Microsoft Entra ID sign-ins. Windows event 4625 is in the SecurityEvent table.", fix: "Start from SecurityEvent." },
    },
    { node: "ago", text: "Comparing TimeGenerated to ago(1d) keeps only events from the last 24 hours." },
    { node: "where", text: "Filtering on Failures has to come after summarize, because the column is created there." },
    { node: "by", text: "If the by Account part is left out, the query returns a single row with the total failures." },
  ],
};
