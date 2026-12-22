export default {
  id: "pick-the-sql",
  num: 5,
  domain: "data",
  layout: "list",
  title: "Pick the SQL",
  tagline: "Six workloads, six different database homes.",
  brief:
    "Litware is moving six database workloads to Azure and refuses to force them all into one service. Read what each workload needs, then pick the home that fits with the least to manage.",
  requirements: [
    "Pick the most managed option that still meets the need",
    "Do not pay for compute that sits idle",
    "Change as little application code as possible",
  ],
  nodes: [
    { id: "idle", role: "One dev database, idle most of the day, must pause by itself", hint: "Compute that follows the load, bills by the second and stops charging when nobody is connected." },
    { id: "pool", role: "200 tenant databases share compute and peak at different times", hint: "Many databases drawing on one shared budget of compute instead of each paying for its own peak." },
    { id: "huge", role: "A 30 TB OLTP database that keeps growing and must scale fast", hint: "Well past the 4 TB ceiling of the ordinary tiers, and quick to add compute or replicas." },
    { id: "instance", role: "SQL Agent jobs and cross-database queries, with no OS to patch", hint: "Instance-level SQL Server features, delivered as a managed service inside your network." },
    { id: "os", role: "A vendor agent must be installed on the database server's OS", hint: "Someone has to sign in to the server itself and install software next to the engine." },
    { id: "oss", role: "The app depends on PostgreSQL extensions such as PostGIS", hint: "A managed open-source relational engine. Not SQL Server, and not a VM." },
  ],
  cards: {
    "sql-serverless": { short: "SQL DB Serverless", name: "Azure SQL Database serverless", what: "Azure SQL Database compute that scales by itself, bills per second and pauses when idle.", icon: "sql-database" },
    "sql-hyperscale": { short: "SQL DB Hyperscale", name: "Azure SQL Database Hyperscale", what: "Azure SQL Database tier that stores up to 128 TB and scales compute and read replicas quickly.", icon: "sql-database" },
    "sql-bc": { short: "Business Critical", name: "Azure SQL Database Business Critical", what: "Azure SQL Database tier on local SSD with built-in replicas. Up to 4 TB.", icon: "sql-database" },
  },
  slots: {
    idle: "sql-serverless",
    pool: "sql-elastic-pool",
    huge: "sql-hyperscale",
    instance: "sql-mi",
    os: "sql-vm",
    oss: "postgres",
  },
  notes: {
    idle: "Serverless scales vCores by itself, bills per second and auto-pauses after an idle period. While paused you pay for storage only.",
    pool: "An elastic pool lets many databases share one set of eDTUs or vCores. It pays off when their peaks are uneven and do not overlap.",
    huge: "Hyperscale grows to 128 TB. Scaling compute or adding read replicas is fast because the data sits on shared page servers, not on each replica.",
    instance: "Managed Instance is a near-complete SQL Server instance as PaaS: SQL Agent, cross-database queries, CLR and Service Broker, with patching done for you.",
    os: "Only SQL Server on a VM gives you the operating system. In return you take on patching, backups and high availability.",
    oss: "Azure Database for PostgreSQL flexible server is managed PostgreSQL with extensions such as PostGIS. No engine rewrite and no VM to run.",
  },
  decoys: [
    { card: "sql-bc", why: "Business Critical is an Azure SQL Database tier built for low latency, and it tops out at 4 TB. It adds speed, not size, SQL Agent or auto-pause." },
    { card: "synapse", why: "A Synapse dedicated SQL pool is a data warehouse for analytics. Every workload here is a transactional database, and new analytics goes to Fabric anyway." },
    { card: "reservations", why: "A reservation discounts compute that runs around the clock for one or three years. It does nothing for a database that sits idle. Serverless pauses it." },
  ],
  trap: "SQL Agent and cross-database queries point to Managed Instance, not Azure SQL Database. Only OS access or an unsupported feature justifies a VM.",
  takeaways: [
    "New app: Azure SQL Database. Instance features: Managed Instance. OS access: SQL Server on a VM.",
    "Serverless pauses one idle database. An elastic pool shares compute across many.",
    "Azure SQL Database past 4 TB = Hyperscale (to 128 TB). Managed Instance has no Hyperscale but holds 32 TB.",
  ],
  curveballs: [
    {
      twist: "The dev database is promoted to production and now runs at a steady load around the clock.",
      affects: ["idle"],
      answer: "Move it from serverless to provisioned compute. Serverless only wins when the database is idle a lot. At a steady load, provisioned vCores cost less, and a reservation or Azure Hybrid Benefit lowers the price further. It is the same database, so the app does not change.",
    },
    {
      twist: "The lift-and-shift workload turns out to use FILESTREAM, which stores files through the Windows file system.",
      affects: ["instance"],
      answer: "Managed Instance does not support FILESTREAM or FileTable, so this workload moves to SQL Server on an Azure VM. You gain every SQL Server feature and control of the OS, and you take back patching, backups and high availability.",
    },
    {
      twist: "Six reporting teams must each query the 30 TB database without slowing each other or the main workload.",
      affects: ["huge"],
      answer: "Stay on Hyperscale and add named replicas, one per team. Each has its own compute size and endpoint but reads the same storage, so no data is copied. Up to 30 named replicas are allowed.",
    },
  ],
  review: [
    {
      node: "instance",
      text: "The workload with SQL Agent jobs moves to a single Azure SQL database, and the jobs are kept as they are.",
      flaw: { why: "Azure SQL Database has no SQL Agent. The jobs would have to be rebuilt as elastic jobs, which is not minimal change.", fix: "Use Azure SQL Managed Instance, which runs SQL Agent jobs unchanged." },
    },
    { node: "pool", text: "The 200 tenant databases share one elastic pool, with a per-database maximum so one tenant cannot starve the rest." },
    {
      node: "idle",
      text: "The dev database uses provisioned compute with a three-year reservation to get the lowest hourly rate.",
      flaw: { why: "A reservation is paid for whether the database is used or not. Idle most of the day means most of it is wasted.", fix: "Use the serverless compute tier with auto-pause." },
    },
    { node: "huge", text: "The 30 TB database runs on Hyperscale with an HA replica, and reports connect with ApplicationIntent=ReadOnly." },
    {
      node: "os",
      text: "The workload that needs the vendor agent runs on SQL Managed Instance, because the instance sits in the company's VNet.",
      flaw: { why: "Sitting in your VNet does not give OS access. Nobody can sign in to a Managed Instance host or install software on it.", fix: "Run it on SQL Server on an Azure VM." },
    },
    { node: "oss", text: "The PostgreSQL app moves to Azure Database for PostgreSQL flexible server rather than to PostgreSQL installed on a VM." },
  ],
};
