export default {
  id: "move-the-datacenter",
  num: 6,
  domain: "design",
  layout: "list",
  title: "Move the datacenter",
  tagline: "One migration need, one tool.",
  brief:
    "Litware is closing its datacenter. The estate holds VMware VMs, databases, files and a reporting feed. For each migration need, pick the Google Cloud tool built for it.",
  requirements: [
    "Use the tool built for each job, not a hand-made script",
    "Keep downtime short where the business cares",
    "Assess first, then move, then modernize if it pays",
  ],
  nodes: [
    { id: "assess", role: "Before any move: find the servers, assess them, estimate cost", hint: "Discovers what you have, sizes it for Google Cloud and prices the move." },
    { id: "vms", role: "Run 60 VMware VMs as ordinary Compute Engine VMs", hint: "Replicates the VM disks and converts them. The VMs end up as native Google Cloud machines." },
    { id: "vsphere", role: "Keep vSphere, vCenter and the same admin tools as they are", hint: "The VMs move with no conversion and the team keeps using its VMware skills." },
    { id: "db", role: "MySQL to Cloud SQL with only minutes of downtime", hint: "Copies the database continuously and lets you cut over when ready." },
    { id: "online", role: "Copy 40 TB of files from another cloud on a nightly schedule", hint: "An online, scheduled transfer into Cloud Storage. The network is good enough." },
    { id: "offline", role: "Move 500 TB over a slow link that would take months", hint: "Data goes on a device that is shipped, not sent over the wire." },
    { id: "cdc", role: "Stream every database change into BigQuery for reports", hint: "Continuous change data capture from a source database into the warehouse." },
  ],
  slots: {
    assess: "migration-center",
    vms: "migrate-to-vms",
    vsphere: "vmware-engine",
    db: "gcp-dms",
    online: "storage-transfer",
    offline: "transfer-appliance",
    cdc: "datastream",
  },
  notes: {
    assess: "Migration Center discovers assets, assesses fit, estimates cost and plans waves. It is the first step, before anything moves.",
    vms: "Migrate to Virtual Machines replicates VMware VMs into Compute Engine and keeps the cutover short.",
    vsphere: "Google Cloud VMware Engine is a managed VMware stack. Workloads move as they are, with no VM conversion.",
    db: "Database Migration Service replicates continuously into Cloud SQL or AlloyDB, so cutover takes minutes.",
    online: "Storage Transfer Service moves data online and on a schedule into Cloud Storage, from another cloud or on-premises.",
    offline: "Transfer Appliance ships a physical device. It wins when the data is huge and the link is slow.",
    cdc: "Datastream captures changes from the source database and writes them to BigQuery or Cloud Storage, continuously.",
  },
  decoys: [
    { card: "migrate-to-containers", why: "Migrate to Containers turns VM-based apps into containers for GKE or Cloud Run. It modernizes. It does not move VMs as they are." },
    { card: "bq-transfer", why: "BigQuery Data Transfer Service loads data into BigQuery on a schedule, from SaaS apps, files and some databases. It does not stream each change, and it does not move VMs." },
  ],
  trap: "Match the move to the data: huge data over a slow link goes by Transfer Appliance, a database with short downtime goes by Database Migration Service.",
  takeaways: [
    "Migration Center first: discover, assess, price.",
    "VMs converted: Migrate to VMs. VMware kept as is: VMware Engine.",
    "Database: DMS. Files: Storage Transfer or Transfer Appliance.",
  ],
  curveballs: [
    {
      twist: "The solution must also finish the file copy within two weeks, and the link was upgraded to a dedicated 10 Gbps circuit.",
      affects: ["offline"],
      answer: "With a fast link, an online transfer becomes realistic. Move that data with Storage Transfer Service instead of shipping Transfer Appliance, but check the maths for 500 TB first.",
    },
    {
      twist: "The team now wants the VMware VMs to land in containers on GKE.",
      affects: ["vms"],
      answer: "Migrate to Containers converts supported VM workloads into containers. That is modernization, so test each app. Migrate to Virtual Machines is the faster move when the goal is simply to leave the datacenter.",
    },
  ],
  review: [
    { node: "assess", text: "The team runs Migration Center discovery first, so the move is planned from real inventory and cost." },
    {
      node: "vms",
      text: "The VMware VMs move to Compute Engine with Database Migration Service.",
      flaw: { why: "Database Migration Service copies databases, not whole VMs.", fix: "Use Migrate to Virtual Machines." },
    },
    { node: "db", text: "MySQL moves to Cloud SQL with Database Migration Service, keeping the source live until cutover." },
    {
      node: "offline",
      text: "500 TB goes over a 100 Mbps link with Storage Transfer Service, because it is online and simple.",
      flaw: { why: "At 100 Mbps the copy takes more than a year, far too long.", fix: "Ship the data with Transfer Appliance." },
    },
    { node: "vsphere", text: "The team picks VMware Engine so its vSphere tools and runbooks work with no change." },
    {
      node: "cdc",
      text: "Datastream is used to move the whole MySQL database to Cloud SQL with minutes of downtime.",
      flaw: { why: "Datastream captures changes for analytics. It does not create a Cloud SQL replica to cut over to.", fix: "Use Database Migration Service." },
    },
  ],
};
