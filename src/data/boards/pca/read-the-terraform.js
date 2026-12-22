export default {
  id: "read-the-terraform",
  num: 20,
  domain: "implement",
  layout: "code",
  title: "Read the Terraform",
  tagline: "A small Google Cloud config, and the commands that run it.",
  brief:
    "Northwind's platform team keeps its infrastructure as Terraform. Five engineers share one config, so state must live in one safe place, and every change is previewed before it is applied.",
  requirements: [
    "Terraform state is shared by the whole team, not kept on laptops",
    "Use the Google Cloud provider",
    "Create a Cloud Storage bucket",
    "Download plugins first, then preview the change with no effect",
  ],
  lang: "hcl",
  code: `terraform {
  backend "{{backend}}" {
    bucket = "nw-tf-state"
  }
}

provider "{{prov}}" {
  project = "nw-prod"
  region  = "europe-west1"
}

resource "{{rtype}}" "logs" {
  name     = "nw-prod-logs"
  location = "EU"
}
# Run: {{init}}, then {{plan}}`,
  nodes: [
    { id: "backend", role: "State backend", hint: "Where Terraform keeps its state file so every engineer sees the same one, with locking.", },
    { id: "prov", role: "Provider", hint: "The plugin that lets Terraform call Google Cloud APIs.", },
    { id: "rtype", role: "Resource type", hint: "Object storage for log files.", },
    { id: "init", role: "First command", hint: "Downloads the provider plugin and connects the backend. Runs before anything else.", },
    { id: "plan", role: "Preview command", hint: "Shows what would be created, changed or deleted. Changes nothing.", },
  ],
  cards: {
    "tf-gcs": { short: "gcs", what: "Stores state in a Cloud Storage bucket, shared by the team and locked during runs.", code: true },
    "tf-google": { short: "google", what: "The Terraform provider for Google Cloud.", code: true },
    "tf-bucket": { short: "google_storage_bucket", what: "The resource type for a Cloud Storage bucket.", code: true },
    "tf-init": { short: "terraform init", what: "Sets up the working directory: downloads providers and configures the backend.", code: true },
    "tf-plan": { short: "terraform plan", what: "Compares the config with real state and prints the planned changes only.", code: true },
    "tf-apply": { short: "terraform apply", what: "Makes the planned changes to real resources.", code: true },
    "tf-local": { short: "local", what: "Keeps state in a file on the machine that runs Terraform.", code: true },
    "tf-dm": { short: "gcloud deployment-manager", what: "Google's older deployment tool, with its own YAML templates. Out of support since March 2026.", code: true },
  },
  slots: { backend: "tf-gcs", prov: "tf-google", rtype: "tf-bucket", init: "tf-init", plan: "tf-plan" },
  notes: {
    backend: "The gcs backend keeps one state file in a bucket for the whole team. It also locks the state, so two engineers cannot apply at once.",
    prov: "provider \"google\" tells Terraform how to talk to Google Cloud. The block also sets the default project and region.",
    rtype: "google_storage_bucket declares a Cloud Storage bucket, the right home for log files.",
    init: "terraform init always comes first. It downloads the Google provider and connects the gcs backend.",
    plan: "terraform plan is a dry run: it prints what would change and touches nothing. Teams read it before they apply.",
  },
  decoys: [
    { card: "tf-local", why: "A local backend keeps state on one laptop. A second engineer would not see it, and two runs could overwrite each other. A shared team needs gcs." },
    { card: "tf-apply", why: "terraform apply makes real changes. The goal is a preview first, and that is what terraform plan does." },
    { card: "tf-dm", why: "Deployment Manager is out of support, and Infrastructure Manager replaces it. It has its own template format. This file is Terraform, so its commands start with terraform." },
  ],
  trap: "The tools are not interchangeable. Terraform has its own commands and a shared gcs backend. Deployment Manager is out of support, replaced by Infrastructure Manager. Plan is not apply.",
  takeaways: [
    "Team state goes in a gcs backend, never in a local file.",
    "init downloads and connects. plan previews. apply changes.",
    "Terraform, not Deployment Manager, is the standard for new work.",
  ],
  curveballs: [
    {
      twist: "The team wants Google to run Terraform for them, with no pipeline runner to host.",
      affects: ["init", "plan"],
      answer: "Use Infrastructure Manager, Google's managed service for Terraform. You submit the same config with gcloud infra-manager and it runs the Terraform steps for you. The file itself barely changes.",
    },
    {
      twist: "The team now needs a VPC network instead of a bucket.",
      affects: ["rtype"],
      answer: "Only the resource type changes: google_compute_network. The provider, the backend and the commands stay as they are.",
    },
  ],
  review: [
    {
      node: "backend",
      text: "State stays in a local file inside each engineer's clone, and everyone runs terraform apply from their own copy.",
      flaw: { why: "Each clone holds its own state. Engineers diverge, and the same bucket could be created or destroyed twice.", fix: "Use the gcs backend so one locked state file is shared." },
    },
    { node: "plan", text: "The pipeline runs terraform plan on every pull request, and a person reads the output before anyone applies." },
    {
      node: "prov",
      text: "CI signs in to the provider with a service account key file that is committed to the repo.",
      flaw: { why: "A key in a repo is a long-lived secret that anyone with read access can copy.", fix: "Use Workload Identity Federation or service account impersonation." },
    },
    { node: "init", text: "After the backend block is edited, terraform init is run again so Terraform reconnects to the right state." },
    { node: "rtype", text: "Running terraform plan alone creates no bucket. The bucket appears only after an apply." },
  ],
};
