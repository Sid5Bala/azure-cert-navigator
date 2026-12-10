export default {
  id: "read-the-policy",
  num: 5,
  domain: "identity",
  layout: "code",
  title: "Read the policy",
  tagline: "Six blanks in an Azure Policy rule that blocks public blobs.",
  brief:
    "Litware wants Azure itself to refuse any storage account that allows public blob access. You read the policy rule and fill in the parts that make it match the right resources and block them.",
  requirements: [
    "Match storage accounts, and only those",
    "Match only when public blob access is allowed",
    "All the conditions must be true together",
    "Refuse the request, do not just report it",
  ],
  lang: "json",
  code: `{
 "{{if}}": {
  "{{all}}": [
   { "field": "type",
     "equals":
      "Microsoft.Storage/storageAccounts" },
   { "field": "Microsoft.Storage/{{alias}}",
     "{{eq}}": true }
  ]
 },
 "{{then}}": {
  "effect": "{{eff}}"
 }
}`,
  nodes: [
    { id: "if", role: "Condition key", hint: "The key that opens the test the resource is checked against." },
    { id: "all", role: "Combine tests", hint: "A logical operator that is true only when every test inside it is true." },
    { id: "alias", role: "Field alias", hint: "The property of the storage account that says whether blobs can be read anonymously." },
    { id: "eq", role: "Compare operator", hint: "Checks that the field is exactly the value given." },
    { id: "then", role: "Outcome key", hint: "The key that opens what happens when the test matches." },
    { id: "eff", role: "Effect value", hint: "The effect that refuses the create or update request." },
  ],
  cards: {
    "kw-if": { short: "if", what: "Opens the condition block. The resource is tested against it.", code: true },
    "kw-allof": { short: "allOf", what: "Logical AND. True only when every condition inside it is true.", code: true },
    "alias-blob": { short: "storageAccounts/allowBlobPublicAccess", what: "The alias for the account setting that allows anonymous blob access.", code: true },
    "kw-equals": { short: "equals", what: "True when the field is exactly the value.", code: true },
    "kw-then": { short: "then", what: "Opens the block that says what the policy does on a match.", code: true },
    "eff-deny": { short: "deny", what: "Rejects the create or update with an error.", code: true },
    "kw-anyof": { short: "anyOf", what: "Logical OR. True when any one condition inside it is true.", code: true },
    "eff-audit": { short: "audit", what: "Logs non-compliance. The request still succeeds.", code: true },
    "eff-dine": { short: "deployIfNotExists", what: "Deploys a related resource or setting when it is missing. It does not refuse requests.", code: true },
    "alias-https": { short: "storageAccounts/supportsHttpsTrafficOnly", what: "The alias for the HTTPS-only setting, not for public blob access.", code: true },
  },
  slots: { if: "kw-if", all: "kw-allof", alias: "alias-blob", eq: "kw-equals", then: "kw-then", eff: "eff-deny" },
  notes: {
    if: "Every policy rule starts with if. It holds the test that decides which resources the policy applies to.",
    all: "allOf is AND. The resource must be a storage account and allow public blob access.",
    alias: "An alias names a resource property for policy. allowBlobPublicAccess is the one for anonymous blob access.",
    eq: "equals compares the field to the value. Here it matches accounts where public blob access is true.",
    then: "then holds the effect. It runs only when the if part matches.",
    eff: "deny stops the create or update with an error. Existing accounts keep running and show as non-compliant.",
  },
  decoys: [
    { card: "kw-anyof", why: "anyOf is OR. The type test alone would match, so the policy would deny every storage account." },
    { card: "eff-audit", why: "audit only logs the problem. The public account is still created, which fails the requirement." },
    { card: "eff-dine", why: "deployIfNotExists deploys something that is missing. It never refuses a request, and this rule has no deployment details." },
    { card: "alias-https", why: "supportsHttpsTrafficOnly is the HTTPS setting. It says nothing about anonymous blob access." },
  ],
  trap: "audit reports, deny blocks. And allOf means AND: swap it for anyOf and the rule denies every storage account.",
  takeaways: [
    "A rule is if (conditions) then (effect).",
    "allOf = AND, anyOf = OR, not = negate.",
    "deny refuses new and changed resources. Existing ones are only flagged.",
  ],
  curveballs: [
    {
      twist: "The solution must also be rolled out first as report-only, to see what would be hit.",
      affects: ["eff"],
      answer: "Start with the audit effect. It lists non-compliant accounts without blocking anyone. When the list is clean, change the effect to deny. The conditions stay the same.",
    },
    {
      twist: "The solution must also deny accounts that do not require HTTPS, in the same policy.",
      affects: ["all"],
      answer: "Keep the type test in allOf and add an anyOf inside it with two tests: public blob access is true, or HTTPS-only is false. A resource then matches if it breaks either rule.",
    },
  ],
  review: [
    {
      node: "eff",
      text: "The effect is audit, which blocks the public storage account and records the attempt.",
      flaw: { why: "audit never blocks. The request succeeds and is only logged.", fix: "Use the deny effect." },
    },
    { node: "alias", text: "The alias test targets allowBlobPublicAccess, so only accounts that allow public blobs match." },
    {
      node: "all",
      text: "Swapping allOf for anyOf keeps the rule the same, since the type test still applies.",
      flaw: { why: "With anyOf the type test alone is enough, so every storage account is denied.", fix: "Keep allOf so both tests must be true." },
    },
    { node: "eff", text: "After the policy is assigned with deny, existing public accounts keep running and show as non-compliant." },
    { node: "if", text: "Policy checks resources when they are created or updated, and again in a compliance cycle every 24 hours." },
  ],
};
