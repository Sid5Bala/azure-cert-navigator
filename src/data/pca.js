// Google Cloud Professional Cloud Architect content module. Plain data only: see README.md for the schema.
// The outline follows Google's exam guide v6.1 (the version with the Altostrat Media, Cymbal Retail,
// EHR Healthcare and KnightMotives Automotive case studies). The reference content is split into
// part files in ./pca/ and merged here.
import partA from "./pca/part-a.js";
import partB from "./pca/part-b.js";

const parts = [partA, partB];
const all = (key) => parts.flatMap((p) => p[key] || []);
const forDomain = (id, key) => parts.flatMap((p) => p.domains?.[id]?.[key] || []);

const DOMAINS = [
  { id: "design", title: "Design & Plan the Architecture", short: "Design", icon: "📐", weight: "~25%", color: "#4285F4", desc: "Turn business and technical requirements into compute, storage, network and migration choices, guided by the Well-Architected Framework." },
  { id: "provision", title: "Manage & Provision Infrastructure", short: "Provision", icon: "🏗️", weight: "~18%", color: "#0F9D58", desc: "Network topologies, storage and compute configuration, plus Vertex AI pipelines, AI Hypercomputer and prebuilt AI APIs." },
  { id: "security", title: "Security & Compliance", short: "Security", icon: "🔐", weight: "~19%", color: "#DB4437", desc: "IAM and the resource hierarchy, keys and secrets, perimeters, zero-trust access, supply chain, AI security and regulation." },
  { id: "process", title: "Technical & Business Processes", short: "Process", icon: "🔁", weight: "~15%", color: "#F4B400", desc: "SDLC and CI/CD, testing, disaster recovery, cost and change management, and proving reliability before production." },
  { id: "implement", title: "Manage Implementation", short: "Implement", icon: "🛠️", weight: "~11%", color: "#AB47BC", desc: "Advise delivery teams: deployment, API management, migration tooling, and working with Google Cloud from code and the CLI." },
  { id: "operate", title: "Solution & Operations Excellence", short: "Operate", icon: "📈", weight: "~12%", color: "#00ACC1", desc: "Observability, alerting, release management, support and reliability practice from the operational excellence pillar." },
  { id: "cases", title: "Case Studies", short: "Cases", icon: "📁", weight: "20–30%", color: "#FF7043", desc: "Two of the four published case studies appear in each exam. Know each company's constraints well enough to pick a design at a glance." },
];

export default {
  id: "pca",
  code: "PCA",
  name: "Google Cloud Professional Cloud Architect",
  vendor: "gcp",
  level: "Professional",
  color: "#F97316",
  skillsDate: "the v6.1 exam guide",
  tagline: "Read the requirement, find the constraint that decides it, pick the managed service that fits.",
  studyGuide: "https://cloud.google.com/learn/certification/cloud-architect",

  blueprint: [
    { id: "design", title: "Designing and planning a cloud solution architecture", weight: "~25%",
      areas: [
        { title: "1.1 Designing a solution infrastructure that meets business requirements", bullets: [
          "Business use cases and product strategy",
          "Functional and non-functional requirements",
          "Business continuity plan",
          "Cost optimization",
          "Supporting the application design",
          "Integration patterns with external systems",
          "Movement of data",
          "Design decision trade-offs",
          "Workload disposition strategies (build, buy, modify, deprecate)",
          "Success measurements (KPI, ROI, metrics)",
          "Security and compliance",
          "Observability",
        ] },
        { title: "1.2 Designing a solution infrastructure that meets technical requirements", bullets: [
          "Google Cloud Well-Architected Framework",
          "High availability and failover design",
          "Flexibility of cloud resources",
          "Scalability to meet growth requirements",
          "Performance and latency",
          "Gemini Cloud Assist",
          "Backup and recovery",
        ] },
        { title: "1.3 Designing network, storage, and compute resources", bullets: [
          "Integration with on-premises and multicloud environments",
          "Google Cloud ML and AI solutions (Gemini models, Agent Builder, Model Garden, AI Hypercomputer)",
          "Cloud-native networking (VPC, peering, firewalls, load balancers, routing, container networking, Shared VPC, Private Service Connect)",
          "Choosing data processing solutions",
          "Choosing storage types (object, file, databases)",
          "Mapping compute needs to platform products (GKE, Cloud Run, Cloud Run functions)",
          "Choosing compute resources (Spot VMs, custom machine types, specialized workloads)",
        ] },
        { title: "1.4 Creating a migration plan", bullets: [
          "Integrating solutions with existing systems",
          "Assessing and migrating systems and data (Migration Center)",
          "Migration methodologies, workload testing, network planning, dependency planning",
          "Software license implications and financial impact",
        ] },
        { title: "1.5 Envisioning future solution improvements", bullets: [
          "Cloud and technology improvements",
          "Evolution of business needs",
          "Cloud-first design approach",
        ] },
      ] },
    { id: "provision", title: "Managing and provisioning a solution infrastructure", weight: "~18%",
      areas: [
        { title: "2.1 Configuring network topologies", bullets: [
          "Extending to on-premises environments (hybrid networking)",
          "Extending to multicloud, including Google Cloud to Google Cloud",
          "Security protection (intrusion protection, access control, firewalls)",
          "VPC design and load balancing",
        ] },
        { title: "2.2 Configuring individual storage systems", bullets: [
          "Data storage allocation",
          "Data processing and compute provisioning",
          "Security and access management",
          "Configuration for data transfer and latency",
          "Data retention and data lifecycle management",
          "Data growth planning",
          "Data protection (backup, recovery)",
        ] },
        { title: "2.3 Configuring compute systems", bullets: [
          "Compute resource provisioning",
          "Compute volatility configuration (Spot vs. standard)",
          "Network configuration for compute (Compute Engine, GKE, serverless networking, VMware Engine)",
          "Infrastructure orchestration, resource configuration, patch management",
          "Container orchestration",
          "Serverless computing",
        ] },
        { title: "2.4 Leveraging Vertex AI for end-to-end ML workflows", bullets: [
          "Vertex AI Pipelines to automate and orchestrate the ML lifecycle",
          "Preparing for Vertex AI data integration",
          "AI Hypercomputer: GPUs and TPUs for training and serving, consumption models, large-scale training",
        ] },
        { title: "2.5 Configuring pre-built solutions or APIs with Vertex AI", bullets: [
          "Telling the Google AI APIs apart (Search, Conversation, Vision, Image, Video, Audio)",
          "Gemini Enterprise features (AI agents and NotebookLM)",
          "Integrating AI models from Model Garden",
        ] },
      ] },
    { id: "security", title: "Designing for security and compliance", weight: "~19%",
      areas: [
        { title: "3.1 Designing for security", bullets: [
          "Identity and access management (IAM)",
          "Resource hierarchy (organizations, folders, projects)",
          "Data security (key management, encryption, secret management)",
          "Separation of duties",
          "Security controls (auditing, VPC Service Controls, context-aware access, organization policy, hierarchical firewall policy)",
          "Customer-managed encryption keys with Cloud KMS",
          "Secure remote access (Identity-Aware Proxy, service account impersonation, Chrome Enterprise Premium, Workload Identity Federation)",
          "Securing the software supply chain",
          "Securing AI (Model Armor, Sensitive Data Protection, secure model deployment)",
        ] },
        { title: "3.2 Designing for compliance", bullets: [
          "Legislation and regulation (health records, children's privacy, data privacy, ownership, data sovereignty)",
          "Commercial (credit card data, personally identifiable information)",
          "Industry certifications (SOC 2)",
          "Audits, including logs",
        ] },
      ] },
    { id: "process", title: "Analyzing and optimizing technical and business processes", weight: "~15%",
      areas: [
        { title: "4.1 Analyzing and defining technical processes", bullets: [
          "Software development life cycle (SDLC)",
          "Continuous integration and continuous deployment",
          "Troubleshooting and root cause analysis",
          "Testing and validation of software and infrastructure",
          "Service catalog and provisioning",
          "Disaster recovery",
        ] },
        { title: "4.2 Analyzing and defining business processes", bullets: [
          "Stakeholder management",
          "Change management",
          "Team assessment and skills readiness",
          "Decision-making processes",
          "Customer success management",
          "Cost and resource optimization (CapEx and OpEx)",
          "Business continuity",
        ] },
        { title: "4.3 Developing procedures to ensure reliability in production", bullets: [
          "Chaos engineering",
          "Penetration testing",
        ] },
      ] },
    { id: "implement", title: "Managing implementation", weight: "~11%",
      areas: [
        { title: "5.1 Advising development and operation teams", bullets: [
          "Application and infrastructure deployment",
          "API management best practices (Apigee)",
          "Testing frameworks (load, unit, integration)",
          "Data and system migration and management tooling",
          "Gemini Cloud Assist",
        ] },
        { title: "5.2 Interacting with Google Cloud programmatically", bullets: [
          "Cloud Shell Editor, Cloud Code, Cloud Shell Terminal",
          "Google Cloud SDKs (gcloud, gsutil, bq)",
          "Cloud emulators (Bigtable, Spanner, Pub/Sub, Firestore)",
          "Infrastructure as code (Terraform)",
          "Accessing Google APIs: best practices",
          "Google API client libraries",
        ] },
      ] },
    { id: "operate", title: "Ensuring solution and operations excellence", weight: "~12%",
      areas: [
        { title: "6.1 Operational excellence pillar of the Well-Architected Framework", bullets: [
          "Principles and recommendations of the pillar",
        ] },
        { title: "6.2 Observability solutions", bullets: [
          "Monitoring and logging",
          "Profiling and benchmarking",
          "Alerting strategies",
        ] },
        { title: "6.3 to 6.6 Running the solution", bullets: [
          "Deployment and release management",
          "Assisting with the support of deployed solutions",
          "Evaluating quality control measures",
          "Reliability in production (chaos engineering, penetration and load testing)",
        ] },
      ] },
  ],

  domains: DOMAINS.map((d) => ({ ...d, terms: forDomain(d.id, "terms"), tables: forDomain(d.id, "tables"), gotchas: forDomain(d.id, "gotchas") })),

  disambig: {
    desc: "Google Cloud has pairs that sound alike and do different jobs. Sort them out here first.",
    groups: all("disambig"),
  },
  services: all("services"),
  decisions: all("decisions"),
  triggers: all("triggers"),
  drills: all("drills"),
  quiz: all("quiz"),
  docs: [
    { n: "Professional Cloud Architect certification", p: "Exam facts, guide and case studies", url: "https://cloud.google.com/learn/certification/cloud-architect" },
    { n: "Exam guide v6.1 (PDF)", p: "The official outline", url: "https://services.google.com/fh/files/misc/v6.1_pca_professional_cloud_architect_exam_guide_english.pdf" },
    { n: "Case study: Altostrat Media", p: "Official case study", url: "https://services.google.com/fh/files/misc/v6.1_pca_altostrat_media_case_study_english.pdf" },
    { n: "Case study: Cymbal Retail", p: "Official case study", url: "https://services.google.com/fh/files/misc/v6.1_pca_cymbal_retail_case_study_english.pdf" },
    { n: "Case study: EHR Healthcare", p: "Official case study", url: "https://services.google.com/fh/files/misc/v6.1_pca_ehr_healthcare_case_study_english.pdf" },
    { n: "Case study: KnightMotives Automotive", p: "Official case study", url: "https://services.google.com/fh/files/misc/v6.1_pca_knightmotives_automotive_case_study_english.pdf" },
    ...all("docs"),
  ],
};
