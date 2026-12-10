// SC-500 content module: Implementing End-to-End Security Controls for Cloud and AI Workloads
// (Microsoft Certified: Cloud and AI Security Engineer Associate). Plain data only: see README.md for the schema.
// The outline follows Microsoft's study guide as published in November 2026. The reference content is split
// into part files in ./sc500/ and merged here.
import partA from "./sc500/part-a.js";
import partB from "./sc500/part-b.js";

const parts = [partA, partB];
const all = (key) => parts.flatMap((p) => p[key] || []);
const forDomain = (id, key) => parts.flatMap((p) => p.domains?.[id]?.[key] || []);

const DOMAINS = [
  { id: "identity", title: "Identity, Access & Governance", short: "Identity", icon: "🪪", weight: "20–25%", color: "#6366F1", desc: "Microsoft Entra controls (PIM, Conditional Access, authentication, app identities, consent), Key Vault, and governance with Azure Policy, RBAC and Defender for Cloud." },
  { id: "datanet", title: "Storage, Databases & Networking", short: "Data & Network", icon: "🧱", weight: "25–30%", color: "#0EA5E9", desc: "Lock down storage accounts and Azure SQL, then the network: NSGs, Virtual Network Manager, Azure Firewall, VPN, private endpoints and Entra Private Access." },
  { id: "compute", title: "Secure Compute & AI", short: "Compute & AI", icon: "🛡️", weight: "20–25%", color: "#10B981", desc: "Security for AI apps and agents, for servers and virtual machines, and for containers, web apps, functions and APIs." },
  { id: "posture", title: "Security Posture & Monitoring", short: "Posture", icon: "📡", weight: "20–25%", color: "#F59E0B", desc: "Defender for Cloud posture and workload protection, Microsoft Sentinel data collection and automation, and Microsoft Security Copilot." },
];

export default {
  id: "sc500",
  code: "SC-500",
  name: "Implementing End-to-End Security Controls for Cloud and AI Workloads",
  level: "Associate",
  color: "#EC4899",
  skillsDate: "November 2026",
  tagline: "Find the control that enforces the requirement, in the product that owns it.",
  studyGuide: "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/sc-500",

  blueprint: [
    { id: "identity", title: "Manage identity, access, and governance", weight: "20–25%",
      areas: [
        { title: "Secure access to resources by using Microsoft Entra ID", bullets: [
          "Implement and configure Privileged Identity Management (PIM)",
          "Implement conditional access policies",
          "Implement and configure authentication methods, including multifactor authentication (MFA) and passwordless",
          "Implement and configure identity for applications, including enterprise applications and app registrations",
          "Manage OAuth permission grants and consent settings",
          "Implement and configure managed identities for Azure resources",
        ] },
        { title: "Secure secrets and keys by using Azure Key Vault", bullets: [
          "Deploy Key Vault",
          "Configure Key Vault settings",
          "Configure access to Key Vault",
          "Configure firewall settings on Key Vault",
          "Manage keys, secrets, and certificates",
          "Scan for secrets by using Defender Cloud Security Posture Management (Defender CSPM)",
          "Implement Defender for Key Vault",
        ] },
        { title: "Implement governance to enforce security and regulatory compliance", bullets: [
          "Implement and configure security controls by using Azure Policy, including built-in and custom policy definitions",
          "Evaluate regulatory compliance by using Microsoft Defender for Cloud",
          "Implement and configure security controls in Defender for Cloud, including security standards and recommendations",
          "Implement resource locks",
          "Manage Azure built-in role assignments",
          "Manage custom roles, including Azure roles and Microsoft Entra roles",
          "Evaluate and remediate overprivileged access assignments by using Azure role-based access control (RBAC)",
          "Configure security controls for backup protection by using Azure Backup security features",
          "Implement and configure security controls by using infrastructure as code",
        ] },
      ] },
    { id: "datanet", title: "Secure storage, databases, and networking", weight: "25–30%",
      areas: [
        { title: "Implement security for storage accounts", bullets: [
          "Implement and configure security for storage accounts",
          "Configure Azure Storage firewall rules",
          "Implement Defender for Storage threat protection configurations",
          "Manage access to storage, including access policies",
        ] },
        { title: "Implement security for databases", bullets: [
          "Implement platform-level security configurations in Azure SQL",
          "Configure database auditing for Azure SQL Database and Azure SQL Managed Instance",
          "Configure Defender for Databases protection across Azure database services",
        ] },
        { title: "Implement security for Azure network services", bullets: [
          "Implement and manage network security groups (NSGs) and application security groups (ASGs)",
          "Implement and configure network access policies by using Azure Virtual Network Manager",
          "Configure security for an Azure Virtual WAN",
          "Implement and configure security for virtual private network (VPN) connections",
          "Implement and configure Microsoft Entra Private Access",
          "Configure Azure private endpoints to secure access to Azure platform as a service (PaaS) resources",
          "Configure Azure Private Link services to secure access to network resources",
          "Implement and configure Azure Firewall",
          "Evaluate effective security rules by using Azure Network Watcher diagnostics",
        ] },
      ] },
    { id: "compute", title: "Secure compute", weight: "20–25%",
      areas: [
        { title: "Implement security for AI", bullets: [
          "Identify overexposure of data in SharePoint",
          "Identify risks related to Microsoft Copilot and AI apps by using Microsoft Purview Data Security Posture Management (DSPM)",
          "Enable and configure real-time protection for Microsoft Copilot Studio agents",
          "Implement conditional access for Microsoft Entra Agent ID",
          "Analyze blast radius for security risks related to Entra Agent ID by using Defender XDR",
          "Manage Entra Agent ID access",
          "Configure and deploy AI Gateway in Azure API Management for Microsoft Foundry",
          "Enable Defender for AI Service in Cloud Workload Protection in Defender for Cloud",
          "Configure guardrails for agent security in Foundry",
          "Monitor AI security by using the Data and AI security dashboard in Defender for Cloud",
          "Manage agents in Microsoft 365 admin center",
        ] },
        { title: "Implement security for servers and virtual machines (VMs)", bullets: [
          "Implement and configure disk encryption",
          "Plan and implement Azure Bastion",
          "Enable and enforce use of just-in-time (JIT) VM access",
          "Extend security controls to hybrid and multicloud servers by using Azure Arc",
          "Onboard servers to Defender for Servers in Defender for Cloud, including hybrid and multicloud scenarios",
          "Configure Defender for Servers settings, including vulnerability scanning, and endpoint detection and response (EDR)",
          "Implement and manage agentless scanning for VMs in Defender for Servers",
          "Configure security features on a VM, including secure boot, virtual Trusted Platform Module (vTPM), integrity monitoring, and security type",
          "Enforce security configuration of Azure-managed servers by using Azure Machine Configuration",
        ] },
        { title: "Implement security for application platform services", bullets: [
          "Detect misconfigurations and runtime risks in container workloads by using Defender for Containers",
          "Implement and configure security controls for Azure Kubernetes Service (AKS)",
          "Implement and configure security controls for Azure Container Registry",
          "Implement and configure security controls for Azure Container Instances and Azure Container Apps",
          "Implement and configure security controls for Azure Functions, including authentication and network access",
          "Implement and configure security controls for Azure Logic Apps",
          "Implement and configure security controls for Azure App Service",
          "Implement and configure Azure Web Application Firewall",
          "Implement security policies for back-end API protection by using API Management",
        ] },
      ] },
    { id: "posture", title: "Manage and monitor security posture", weight: "20–25%",
      areas: [
        { title: "Manage security posture by using Defender for Cloud", bullets: [
          "Identify security risks by using Defender CSPM",
          "Evaluate compliance against security frameworks by using Defender for Cloud",
          "Enable and configure Defender for Cloud workload protection plans",
          "Connect hybrid cloud and multicloud environments to Defender for Cloud, including Amazon Web Services (AWS) and Google Cloud Platform (GCP)",
          "Configure Microsoft Defender Vulnerability Management settings for Azure VMs",
          "Discover unprotected assets and vulnerabilities by using Microsoft Defender External Attack Surface Management (EASM)",
        ] },
        { title: "Implement activity and event collection in Microsoft Sentinel", bullets: [
          "Create and connect workspaces in Microsoft Sentinel",
          "Assign roles in Microsoft Sentinel",
          "Implement and use content hub solutions",
          "Configure and use Microsoft data connectors for Azure resources",
          "Implement and configure syslog and Common Event Format (CEF) event collections",
          "Implement and configure collection of Windows Security events by using data collection rules, including Windows Event Forwarding (WEF)",
          "Create custom log tables in the workspace to store ingested data",
          "Implement automation rules and playbooks in Microsoft Sentinel",
          "Implement data retention in Microsoft Sentinel data stores",
          "Query Microsoft Purview Audit in Defender XDR",
        ] },
        { title: "Implement Microsoft Security Copilot", bullets: [
          "Configure workspaces for Security Copilot",
          "Manage permissions and roles in Security Copilot",
          "Enable and configure plugins",
          "Enable and configure Microsoft agents and Security Store agents",
        ] },
      ] },
  ],

  domains: DOMAINS.map((d) => ({ ...d, terms: forDomain(d.id, "terms"), tables: forDomain(d.id, "tables"), gotchas: forDomain(d.id, "gotchas") })),

  disambig: {
    desc: "Microsoft security has many names that sound alike. Sort them out here first.",
    groups: all("disambig"),
  },
  services: all("services"),
  decisions: all("decisions"),
  triggers: all("triggers"),
  drills: all("drills"),
  quiz: all("quiz"),
  docs: [
    { n: "SC-500 study guide (skills measured)", p: "SC-500 study guide", url: "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/sc-500" },
    { n: "Cloud and AI Security Engineer Associate", p: "Cloud and AI Security Engineer Associate certification", url: "https://learn.microsoft.com/en-us/credentials/certifications/cloud-and-ai-security-engineer-associate/" },
    ...all("docs"),
    { n: "Network security groups", p: "network security groups overview", url: "https://learn.microsoft.com/en-us/azure/virtual-network/network-security-groups-overview" },
    { n: "Azure Virtual Network Manager", p: "Virtual Network Manager security admin rules", url: "https://learn.microsoft.com/en-us/azure/virtual-network-manager/overview" },
    { n: "Azure Firewall", p: "Azure Firewall overview", url: "https://learn.microsoft.com/en-us/azure/firewall/overview" },
    { n: "Private endpoints", p: "private endpoint overview", url: "https://learn.microsoft.com/en-us/azure/private-link/private-endpoint-overview" },
    { n: "Network Watcher", p: "Network Watcher overview", url: "https://learn.microsoft.com/en-us/azure/network-watcher/network-watcher-overview" },
  ],
};
