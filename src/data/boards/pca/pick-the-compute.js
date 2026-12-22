export default {
  id: "pick-the-compute",
  num: 1,
  domain: "design",
  layout: "list",
  title: "Pick the compute",
  tagline: "One requirement decides it. Match the workload to where it runs.",
  brief:
    "Northwind is moving six workloads to Google Cloud. Each one has a single detail that picks its compute service. Find that detail and hand over the right card.",
  requirements: [
    "Use the least operational work that still meets the need",
    "Match the one deciding detail, not the biggest service",
    "Do not pay for idle capacity where you can avoid it",
  ],
  nodes: [
    { id: "root", role: "Always-on licensed app whose installer needs root on the OS", hint: "You must control the operating system itself and keep the server running." },
    { id: "container", role: "Stateless container, scale to zero, no cluster to run", hint: "Bring an image. No nodes, no Kubernetes, and no cost when nobody calls it." },
    { id: "file", role: "A few lines of code run when a file lands in a bucket", hint: "Source code reacts to one event. No container image to build." },
    { id: "k8s", role: "Team needs the Kubernetes API, Helm charts and operators", hint: "The tooling the team uses talks to a Kubernetes control plane." },
    { id: "batch", role: "Fault-tolerant overnight jobs at the lowest VM price", hint: "Work that can restart if the VM is taken back, run at a deep discount." },
    { id: "cores", role: "Software licences are priced per physical core", hint: "Your VMs must sit on hardware that only you use, so you can count its cores." },
  ],
  slots: {
    root: "compute-engine",
    container: "cloud-run",
    file: "cloud-run-functions",
    k8s: "gke",
    batch: "spot-vm",
    cores: "sole-tenant",
  },
  notes: {
    root: "Only a VM gives root on the OS. Compute Engine runs the vendor installer, and a regular VM stays up, unlike a Spot VM.",
    container: "Cloud Run runs a container image, scales to zero and has no cluster. Stateless is the catch: keep state elsewhere.",
    file: "Cloud Run functions runs a short function when an event fires, such as a new object in Cloud Storage.",
    k8s: "Helm and operators need the Kubernetes API. GKE gives you that API, with Autopilot managing the nodes if you want.",
    batch: "Spot VMs cost the least but can be reclaimed at any time. Overnight jobs that can retry are the right fit.",
    cores: "Sole-tenant nodes are physical servers dedicated to you, so a per-core licence can be counted and honoured.",
  },
  decoys: [
    { card: "vmware-engine", why: "VMware Engine moves vSphere VMs as they are. None of these workloads run on vSphere, and it is dedicated, costly hardware." },
    { card: "bare-metal", why: "Bare Metal Solution is for workloads that cannot run on a VM at all. For Oracle, Google now points to Oracle Database@Google Cloud first. No row here needs either." },
  ],
  trap: "Pick on the deciding detail: root on the OS means a VM, the Kubernetes API means GKE, no cluster means Cloud Run, a tiny event handler means functions.",
  takeaways: [
    "Root on the OS or a vendor installer: Compute Engine.",
    "Container with no cluster, scale to zero: Cloud Run.",
    "Kubernetes API, Helm or operators: GKE.",
  ],
  curveballs: [
    {
      twist: "The licensed app must now run on a VM that keeps its vendor's per-core licence count.",
      affects: ["root"],
      answer: "Put the Compute Engine VMs on sole-tenant nodes. The OS control stays the same, and the node's fixed physical cores make the per-core licence countable.",
    },
    {
      twist: "The overnight jobs can no longer be restarted if they stop halfway.",
      affects: ["batch"],
      answer: "Spot VMs can be reclaimed at any time, so uninterruptible work moves to standard Compute Engine VMs. You pay more. A committed use discount would not help, because you pay for it day and night and these jobs only run at night.",
    },
  ],
  review: [
    { node: "container", text: "The stateless container service runs on Cloud Run, with session data kept in Memorystore, so it can scale to zero safely." },
    {
      node: "file",
      text: "The bucket event handler is a GKE cluster, because Kubernetes can run any code.",
      flaw: { why: "A cluster is a lot to run for a few lines of code. It is not the least operational work.", fix: "Use Cloud Run functions triggered by the Cloud Storage event." },
    },
    { node: "k8s", text: "The team keeps GKE because their Helm charts and operators need the Kubernetes API." },
    {
      node: "batch",
      text: "The overnight jobs run on Spot VMs, and each job checkpoints so it can restart.",
    },
    {
      node: "root",
      text: "The installer-based licensed app runs on Cloud Run because it is the simplest option.",
      flaw: { why: "Cloud Run gives no root on an OS you control, so the vendor installer cannot run.", fix: "Run it on Compute Engine." },
    },
    {
      node: "cores",
      text: "The per-core licence is covered by running the VMs on shared hosts, because those hosts report their core count.",
      flaw: { why: "Shared hosts do not give you dedicated physical cores to count.", fix: "Use sole-tenant nodes." },
    },
  ],
};
