export default {
  id: "pick-the-database",
  num: 2,
  domain: "design",
  layout: "list",
  title: "Pick the database",
  tagline: "Spot the one phrase that picks the data store.",
  brief:
    "Contoso is starting seven projects on Google Cloud, and each needs a different data store. Read the key phrase in each row and hand over the database that fits it.",
  requirements: [
    "Match the key phrase to the service built for it",
    "Prefer a managed service over running a database on VMs",
    "Do not use an analytics store for app transactions",
  ],
  nodes: [
    { id: "lift", role: "Lift and shift a MySQL app with no code changes", hint: "A regional relational database that speaks the engine the app already uses. Google patches and backs it up." },
    { id: "pg", role: "Demanding PostgreSQL app with live analytics on the same data", hint: "PostgreSQL-compatible, tuned for heavy transactions and fast analytical queries together." },
    { id: "global", role: "Global ledger that needs strong consistency in many regions", hint: "Relational, scales out, and gives the same answer to every reader worldwide." },
    { id: "mobile", role: "Mobile app with offline sync and live updates", hint: "A serverless document store that caches on the device and syncs when it is back online." },
    { id: "series", role: "Time series from millions of sensors at huge write rates", hint: "Wide-column storage with single-digit millisecond key lookups at enormous scale." },
    { id: "warehouse", role: "SQL analytics over petabytes for dashboards", hint: "A serverless warehouse. No servers, no indexes, scans huge tables with SQL." },
    { id: "cache", role: "Sub-millisecond cache for session data", hint: "In-memory storage that sits in front of another database to take the read load." },
  ],
  cards: {
    "self-mysql": { short: "MySQL on VMs", what: "You install and run MySQL yourself on Compute Engine. You own patching, backups and failover.", icon: "compute-engine" },
  },
  slots: {
    lift: "cloud-sql",
    pg: "alloydb",
    global: "spanner",
    mobile: "firestore",
    series: "bigtable",
    warehouse: "bigquery",
    cache: "memorystore",
  },
  notes: {
    lift: "Cloud SQL runs MySQL, PostgreSQL and SQL Server as a managed service. It is the lowest-effort home for an existing app.",
    pg: "AlloyDB is PostgreSQL-compatible and built for high transaction speed and analytical queries on the same data.",
    global: "Spanner gives relational data with strong consistency across regions, and scales horizontally. Cloud SQL cannot.",
    mobile: "Firestore has client SDKs with offline cache and real-time listeners, which is what mobile sync needs.",
    series: "Bigtable handles very high write rates and key-based reads. Design the row key well, because it is the only index.",
    warehouse: "BigQuery is a serverless warehouse for analytics. It is not meant for single-row app transactions.",
    cache: "Memorystore is managed Redis or Valkey in memory, so reads return in under a millisecond.",
  },
  decoys: [
    { card: "self-mysql", why: "Running MySQL on VMs works, but you own patching, backups and failover. The managed service does the same job with less work." },
    { card: "cloud-storage", why: "Cloud Storage holds objects, not rows. It has no queries, transactions or indexes, so it is not a database for any of these." },
  ],
  trap: "Match the phrase: global strong consistency is Spanner, not Cloud SQL. Huge write rates by key is Bigtable. Analytics is BigQuery, never the app's database.",
  takeaways: [
    "Global strong consistency: Spanner.",
    "Existing MySQL or SQL Server: Cloud SQL. Demanding PostgreSQL: AlloyDB.",
    "Analytics: BigQuery. Cache: Memorystore. Time series: Bigtable.",
  ],
  curveballs: [
    {
      twist: "The MySQL app must now also be writable from three continents with strong consistency.",
      affects: ["lift"],
      answer: "Cloud SQL has one writable primary in one region. Move to Spanner in a multi-region configuration, and expect schema and query changes plus a higher price.",
    },
    {
      twist: "The time series must now be queried with SQL by analysts across the whole history.",
      affects: ["series"],
      answer: "Keep Bigtable for the live writes and lookups, and add BigQuery for the analyst queries. Bigtable data can be queried from BigQuery through an external table, or exported there.",
    },
  ],
  review: [
    { node: "mobile", text: "The mobile app uses Firestore, so users can keep working offline and their changes sync later." },
    {
      node: "global",
      text: "The global ledger uses Cloud SQL with read replicas in each region to keep consistency worldwide.",
      flaw: { why: "Read replicas are asynchronous and Cloud SQL has one writer, so readers can see old data.", fix: "Use Spanner multi-region." },
    },
    { node: "warehouse", text: "The dashboards read from BigQuery, and the app keeps its orders in a separate transactional database." },
    {
      node: "cache",
      text: "Session data is stored in BigQuery because it scales to any size.",
      flaw: { why: "BigQuery is a warehouse. It is slow and costly for tiny, constant lookups.", fix: "Use Memorystore." },
    },
    { node: "series", text: "The sensor data goes into Bigtable with a row key that starts with the sensor id and then the time." },
    {
      node: "lift",
      text: "The MySQL app moves to Spanner, because Spanner can do everything Cloud SQL can.",
      flaw: { why: "Spanner is not MySQL. The app needs a rewrite, and you pay for global scale you do not need.", fix: "Use Cloud SQL for MySQL." },
    },
  ],
};
