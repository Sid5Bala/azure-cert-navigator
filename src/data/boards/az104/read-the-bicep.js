export default {
  id: "read-the-bicep",
  num: 10,
  domain: "compute",
  layout: "code",
  title: "Read the Bicep",
  tagline: "Five blanks in a short Bicep file the exam loves.",
  brief:
    "Wingtip deploys storage through a Bicep file that calls a storage module. The account name must be chosen at deploy time, the resources must land in the resource group's region, and the account's ID must come back.",
  requirements: [
    "The caller supplies the account name at deploy time",
    "Reuse storage.bicep as a module, not a copy",
    "Resources use the resource group's region",
    "Hand the new account's ID back to the caller",
  ],
  lang: "bicep",
  code: `{{kw}} name string = 'stwingtip01'

{{mod}} st './storage.bicep' = {
  name: 'storage-deploy'
  params: {
    name: name
    location: {{loc}}
  }
}

{{out}} id string = st.outputs.id

// az {{cmd}} -g rg-wingtip -f main.bicep`,
  nodes: [
    { id: "kw", role: "Input keyword", hint: "Declares a value the caller can set when the deployment starts." },
    { id: "mod", role: "File reuse", hint: "Pulls in another Bicep file by its path so it deploys as part of this one." },
    { id: "loc", role: "Region value", hint: "An expression that returns the Azure region of the group being deployed to." },
    { id: "out", role: "Result keyword", hint: "Returns a value from the deployment to whoever ran it." },
    { id: "cmd", role: "Deploy command", hint: "The CLI verb path that deploys a Bicep file into one resource group." },
  ],
  cards: {
    "kw-param": { short: "param", what: "Bicep keyword for an input. Its value can be set at deploy time.", code: true },
    "kw-module": { short: "module", what: "Bicep keyword that deploys another Bicep file or registry module.", code: true },
    "rg-location": { short: "resourceGroup().location", what: "Returns the region of the resource group being deployed to.", code: true },
    "kw-output": { short: "output", what: "Bicep keyword that returns a value after the deployment.", code: true },
    "cli-group": { short: "deployment group create", what: "The az command that deploys a template into a resource group.", code: true },
    "kw-parameters": { short: "parameters", what: "The ARM JSON section name for inputs. Not a Bicep keyword.", code: true },
    "kw-outputs": { short: "outputs", what: "The ARM JSON section name for results. Bicep uses the singular keyword.", code: true },
    "rg-id": { short: "resourceGroup().id", what: "Returns the resource ID of the group, a long path and not a region.", code: true },
    "cli-sub": { short: "deployment sub create", what: "The az command that deploys at subscription scope. It needs a location, not a group.", code: true },
  },
  slots: { kw: "kw-param", mod: "kw-module", loc: "rg-location", out: "kw-output", cmd: "cli-group" },
  notes: {
    kw: "param declares an input. The value can come from the command line or a parameter file, and the default is used when none is given.",
    mod: "module deploys another file as part of this deployment. It is how Bicep reuses code, so nothing is copied.",
    loc: "resourceGroup().location returns the group's region, so the module's resources land where the group lives.",
    out: "output sends a value back to the caller. Here it passes on the ID that the module returned.",
    cmd: "az deployment group create deploys the file into the group named with -g. Add what-if instead of create to preview first.",
  },
  decoys: [
    { card: "kw-parameters", why: "parameters is the ARM JSON section name. Bicep declares each input with the keyword param." },
    { card: "kw-outputs", why: "ARM JSON has an outputs section. In Bicep each result is declared with the singular output keyword." },
    { card: "rg-id", why: "resourceGroup().id returns the group's resource ID path. A location property needs a region name such as westeurope." },
    { card: "cli-sub", why: "deployment sub create deploys at subscription scope and takes a location, not -g. This file targets a resource group." },
  ],
  trap: "Bicep is not ARM JSON. It says param and output (singular), and the command is az deployment group create for a resource group.",
  takeaways: [
    "param = input at deploy time. var = value computed in the file.",
    "module reuses a file. existing reads a resource without redeploying it.",
    "Resource group scope: az deployment group create -g.",
  ],
  curveballs: [
    {
      twist: "The solution must also create the resource group itself as part of the deployment.",
      affects: ["cmd", "loc", "mod"],
      answer: "A group cannot create itself, so deploy one level up: set targetScope to subscription and run az deployment sub create with a location. Give the module a scope, so the storage lands in the new group. At subscription scope resourceGroup() has no group to read, so the region comes from a parameter.",
    },
    {
      twist: "The solution must also let the caller choose the region, with the resource group's region as the default.",
      affects: ["loc"],
      answer: "Add a param for the location whose default is resourceGroup().location, and pass that param to the module. Callers can then override it. The default expression itself does not change.",
    },
  ],
  review: [
    {
      node: "kw",
      text: "The storage account name is a param, so each environment passes its own value.",
    },
    {
      node: "mod",
      text: "The module line is changed to the resource keyword so storage.bicep deploys.",
      flaw: { why: "resource needs a resource type string. A path to another Bicep file is deployed with module.", fix: "Use the module keyword." },
    },
    { node: "loc", text: "location uses resourceGroup().location, so the resources deploy in the group's region." },
    { node: "out", text: "The ID is exposed with an output, so a pipeline can read it after deployment." },
    {
      node: "cmd",
      text: "The team runs az deployment sub create -g rg-wingtip to deploy this file.",
      flaw: { why: "Subscription scope does not take a resource group. It needs a location and a template targeting the subscription.", fix: "Run az deployment group create -g rg-wingtip." },
    },
    { node: "cmd", text: "Before deploying, an admin runs az deployment group what-if to preview the changes." },
  ],
};
