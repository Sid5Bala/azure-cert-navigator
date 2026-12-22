// Card catalog: every product or resource a board can ask you to place. Azure cards are below,
// Google Cloud cards are in cards-gcp.js.
// `icon` names a file in Microsoft's official Azure icon pack (copied to public/icons/azure/<id>.svg by
// `npm run icons`). Cards without an icon render as a text card. Boards may also define their own local
// cards (roles, settings, code tokens) in `board.cards`; see src/data/boards/README.md.

import { GCP_CARDS } from "./cards-gcp.js";

const c = (id, name, short, icon, what, pick) => ({ id, name, short, icon: icon || null, vendor: "azure", what, pick: pick || "" });

export const AZURE_CARDS = [
  // ---- Compute ----
  c("vm", "Azure Virtual Machines", "Virtual Machine", "Virtual-Machine", "IaaS server. You own the OS, patching and scaling.", "Legacy apps or anything that needs full OS control."),
  c("vmss", "Virtual Machine Scale Sets", "VM Scale Set", "VM-Scale-Sets", "A group of VMs that can autoscale and spread across zones. Flexible mode can mix VM sizes.", "Scale-out VM workloads behind a load balancer."),
  c("availability-set", "Availability set", "Availability Set", "Availability-Sets", "Spreads VMs across fault and update domains inside one datacenter.", "No zones for the region or VM size, or VMs that need very low latency between them."),
  c("managed-disk", "Azure managed disks", "Managed Disk", "Disks", "Block storage for a VM: Standard HDD/SSD, Premium SSD, Premium SSD v2 or Ultra.", "Every VM disk. Not shared file storage."),
  c("disk-snapshot", "Disk snapshot", "Snapshot", "Disks-Snapshots", "Point-in-time, crash-consistent copy of one disk. Manual, no schedule.", "A quick copy before a risky change."),
  c("compute-gallery", "Azure Compute Gallery", "Compute Gallery", "Azure-Compute-Galleries", "Stores and replicates VM image versions across regions.", "Roll the same golden image out everywhere."),
  c("app-service", "Azure App Service", "App Service", "App-Services", "Managed web app and API hosting with slots, scaling and certificates.", "Web apps and APIs with no OS to manage."),
  c("app-service-plan", "App Service plan", "App Svc Plan", "App-Service-Plans", "The compute (tier, size, instance count) that App Service apps run on.", "The tier decides slots, VNet integration and zones."),
  c("deployment-slot", "Deployment slots", "Deploy Slot", "Web-Slots", "A live staging copy of a web app that you swap into production.", "Zero-downtime releases. Needs Standard tier or higher."),
  c("ase", "App Service Environment v3", "ASE v3", "App-Service-Environments", "Single-tenant App Service deployed inside your own virtual network.", "Strict isolation or regulatory needs."),
  c("static-web-apps", "Azure Static Web Apps", "Static Web Apps", "Static-Apps", "Global hosting for a static front end with a serverless API.", "Single-page apps built from a Git repo."),
  c("functions", "Azure Functions", "Functions", "Function-Apps", "Event-driven serverless code with triggers and bindings.", "Short event handlers, timers and queue processors."),
  c("logic-apps", "Azure Logic Apps", "Logic Apps", "Logic-Apps", "Low-code workflows with hundreds of connectors.", "Approvals and SaaS integration without writing code."),
  c("aci", "Azure Container Instances", "Container Inst.", "Container-Instances", "Runs a container group with no orchestrator, billed per second.", "Short jobs and simple single containers. No autoscale."),
  c("container-apps", "Azure Container Apps", "Container Apps", "Container-Apps-Environments", "Serverless containers with revisions, KEDA scaling and scale to zero.", "Microservices without running Kubernetes."),
  c("aks", "Azure Kubernetes Service", "AKS", "Kubernetes-Services", "Managed Kubernetes. With AKS Standard you run the node pools. AKS Automatic runs them for you.", "You need the Kubernetes API or its ecosystem."),
  c("acr", "Azure Container Registry", "Container Registry", "Container-Registries", "Private registry for container images. Premium adds private endpoints and geo-replication.", "Store and pull your own images."),
  c("batch", "Azure Batch", "Batch", "Batch-Accounts", "Schedules large parallel and HPC jobs across pools of VMs.", "Thousands of independent compute tasks."),
  c("bicep", "Bicep / ARM template", "Bicep", "Templates", "Declarative infrastructure as code for Azure resources.", "Repeatable deployments you can review and what-if."),
  c("template-specs", "Template specs", "Template Specs", "Template-Specs", "A template stored as a versioned Azure resource you share with RBAC.", "Publish approved templates to other teams."),
  c("deployment-stack", "Deployment stacks", "Deploy Stack", null, "Manages a set of resources as one unit, with deny settings that block changes.", "Protect what a template deployed. Replaces Blueprints."),
  c("autoscale", "Autoscale", "Autoscale", "Auto-Scale", "Rules that add or remove instances on a metric or schedule.", "Match capacity to load automatically."),

  // ---- Networking ----
  c("vnet", "Azure Virtual Network", "Virtual Network", "Virtual-Networks", "Your private network in one region and one subscription.", "The base for every private workload."),
  c("subnet", "Subnet", "Subnet", "Subnet", "A range inside a VNet. NSGs, route tables and delegations attach here.", "Separate tiers and special services."),
  c("peering", "VNet peering", "VNet Peering", "Peerings", "Private, low-latency link between two VNets. Not transitive.", "Connect VNets, including across regions."),
  c("nsg", "Network security group", "NSG", "Network-Security-Groups", "Stateful allow and deny rules on a subnet or NIC. Lowest priority number wins.", "Basic layer 3 and 4 filtering."),
  c("asg", "Application security group", "ASG", "Application-Security-Groups", "A named group of NICs you use in NSG rules instead of IP addresses.", "Rules that follow the workload, not the IP."),
  c("route-table", "Route table (UDR)", "Route Table", "Route-Tables", "User-defined routes that override Azure's default routing for a subnet.", "Force traffic through a firewall or appliance."),
  c("public-ip", "Public IP address", "Public IP", "Public-IP-Addresses", "A Standard SKU, static public address for a load balancer, gateway or VM.", "Anything that must be reached from the internet."),
  c("nat-gateway", "Azure NAT Gateway", "NAT Gateway", "NAT", "Outbound-only internet access for a subnet from fixed public IPs.", "Predictable outbound addresses, no inbound."),
  c("load-balancer", "Azure Load Balancer", "Load Balancer", "Load-Balancers", "Layer 4 (TCP/UDP) balancer, public or internal. Regional, with a Global tier for failover between regions. Closed until an NSG allows traffic.", "Non-HTTP traffic or an internal tier."),
  c("app-gateway", "Azure Application Gateway", "App Gateway", "Application-Gateways", "Regional layer 7 balancer with path routing, TLS termination and optional WAF.", "Regional HTTPS routing or WAF."),
  c("waf", "Azure Web Application Firewall", "WAF", "Web-Application-Firewall-Policies(WAF)", "OWASP rule policy attached to Application Gateway or Front Door.", "Block common web attacks."),
  c("front-door", "Azure Front Door", "Front Door", "Front-Door-and-CDN-Profiles", "Global layer 7 entry point with anycast, caching, WAF and origin failover.", "Multi-region HTTPS apps."),
  c("traffic-manager", "Azure Traffic Manager", "Traffic Manager", "Traffic-Manager-Profiles", "DNS-based global routing. It never sits in the data path.", "Global routing for any protocol."),
  c("firewall", "Azure Firewall", "Azure Firewall", "Firewalls", "Managed stateful firewall with network, application (FQDN) and DNAT rules.", "Central inspection of traffic in a hub."),
  c("bastion", "Azure Bastion", "Bastion", "Bastions", "Managed RDP and SSH to VMs over TLS, with no public IP on the VM.", "Admin access without exposing port 3389 or 22."),
  c("vpn-gateway", "Azure VPN Gateway", "VPN Gateway", "Virtual-Network-Gateways", "Encrypted IPsec tunnels over the internet: site-to-site and point-to-site.", "Low-cost hybrid link or ExpressRoute backup."),
  c("expressroute", "Azure ExpressRoute", "ExpressRoute", "ExpressRoute-Circuits", "Private circuit to Microsoft through a provider. Not encrypted by default.", "Predictable latency and high bandwidth."),
  c("virtual-wan", "Azure Virtual WAN", "Virtual WAN", "Virtual-WANs", "Microsoft-managed hubs that join VPN, ExpressRoute and VNets at scale.", "Many branches and regions."),
  c("private-endpoint", "Private endpoint", "Private Endpoint", "Private-Endpoints", "A private IP in your subnet for one specific PaaS resource.", "Take a PaaS service off the public internet."),
  c("service-endpoint", "Service endpoint", "Service Endpoint", "Service-Endpoint-Policies", "Sends a subnet's traffic to a PaaS service over the backbone. The service keeps its public IP.", "Free and simple, but weaker than a private endpoint."),
  c("private-link-service", "Private Link service", "Private Link Svc", "Private-Link-Service", "Publishes your own service behind a Standard Load Balancer to other VNets or tenants.", "Offer your app privately to consumers."),
  c("dns", "Azure DNS", "Azure DNS", "DNS-Zones", "Hosts public DNS zones on Azure name servers.", "Internet-facing name resolution."),
  c("private-dns", "Private DNS zone", "Private DNS Zone", "DNS-Zones", "Name resolution inside linked VNets, including privatelink zones.", "Resolve private endpoints and VM names."),
  c("dns-resolver", "DNS Private Resolver", "DNS Resolver", "DNS-Private-Resolver", "Managed inbound and outbound DNS forwarding between Azure and on-premises.", "Hybrid name resolution without DNS VMs."),
  c("ddos", "Azure DDoS Protection", "DDoS Protection", "DDoS-Protection-Plans", "Adaptive volumetric attack protection for public IPs in a VNet.", "Internet-facing workloads on public IPs."),
  c("network-watcher", "Network Watcher", "Network Watcher", "Network-Watcher", "Diagnostics: IP flow verify, next hop, connection troubleshoot, flow logs.", "Find out why traffic is blocked or misrouted."),

  // ---- Storage ----
  c("storage-account", "Storage account", "Storage Account", "Storage-Accounts", "The container for blobs, files, queues and tables. It sets redundancy and networking.", "General purpose v2 is the default choice."),
  c("blob", "Azure Blob Storage", "Blob Storage", "Blob-Block", "Object storage with Hot, Cool, Cold and Archive tiers. Smart tier moves blobs between the first three for you.", "Unstructured data, backups and static files."),
  c("files", "Azure Files", "Azure Files", "Azure-Fileshares", "Managed SMB and NFS file shares.", "Lift-and-shift file shares."),
  c("queue-storage", "Queue Storage", "Storage Queue", "Storage-Queue", "Simple, cheap message queue. No ordering guarantees or sessions.", "Basic decoupling of background work."),
  c("table-storage", "Table Storage", "Table Storage", "Table", "Low-cost key-attribute NoSQL store inside a storage account.", "Simple lookups at very low cost."),
  c("adls", "Azure Data Lake Storage (Gen2)", "Data Lake Gen2", "Data-Lake-Storage-Gen1", "Blob storage with a hierarchical namespace and POSIX-style ACLs.", "Analytics and big data lakes."),
  c("file-sync", "Azure File Sync", "File Sync", "Storage-Sync-Services", "Syncs Windows file servers with an Azure file share and tiers cold files to the cloud.", "Branch offices that need a local cache."),
  c("netapp", "Azure NetApp Files", "NetApp Files", "Azure-NetApp-Files", "Enterprise NFS and SMB volumes with very low latency.", "SAP HANA, HPC and demanding file workloads."),
  c("data-box", "Azure Data Box", "Data Box", "Data-Box", "A physical device Microsoft ships to move large data sets offline.", "Tens of terabytes over a slow link."),
  c("storage-mover", "Azure Storage Mover", "Storage Mover", "Azure-Storage-Mover", "Managed online migration of file shares into Azure Storage.", "Move file servers without downtime."),
  c("azcopy", "AzCopy", "AzCopy", null, "Command-line tool that copies blobs and files to, from and between storage accounts.", "Scripted copies, about 1 TB or less."),

  // ---- Data ----
  c("sql-database", "Azure SQL Database", "Azure SQL DB", "SQL-Database", "Managed single SQL database with serverless, Hyperscale and zone-redundant options.", "New cloud apps that need SQL."),
  c("sql-elastic-pool", "SQL elastic pool", "Elastic Pool", "SQL-Elastic-Pools", "Many Azure SQL databases sharing one pool of compute.", "Lots of databases with uneven, non-overlapping peaks."),
  c("sql-mi", "Azure SQL Managed Instance", "SQL MI", "SQL-Managed-Instance", "Near-full SQL Server instance compatibility, deployed in your VNet.", "Lift and shift with SQL Agent or cross-database queries."),
  c("sql-vm", "SQL Server on Azure VM", "SQL on VM", "Azure-SQL-VM", "SQL Server on a VM you manage.", "You need OS access or an unsupported feature."),
  c("postgres", "Azure Database for PostgreSQL", "PostgreSQL", "Azure-Database-PostgreSQL-Server", "Managed PostgreSQL flexible server.", "Open-source relational apps."),
  c("mysql", "Azure Database for MySQL", "MySQL", "Azure-Database-MySQL-Server", "Managed MySQL flexible server.", "Apps built on MySQL."),
  c("cosmos-db", "Azure Cosmos DB", "Cosmos DB", "Azure-Cosmos-DB", "Globally distributed NoSQL database with tunable consistency and multi-region writes.", "Global low-latency or schema-flexible data."),
  c("managed-redis", "Azure Managed Redis", "Managed Redis", "Azure-Managed-Redis", "Managed in-memory cache. Successor to Azure Cache for Redis.", "Session state and hot reads."),
  c("synapse", "Azure Synapse Analytics", "Synapse", "Azure-Synapse-Analytics", "Data warehouse with SQL pools, Spark and pipelines.", "Existing enterprise warehousing."),
  c("data-factory", "Azure Data Factory", "Data Factory", "Data-Factories", "Managed data integration: pipelines that copy and transform data. Fabric Data Factory is the next generation.", "Scheduled ETL and ELT across many sources."),
  c("databricks", "Azure Databricks", "Databricks", "Azure-Databricks", "Managed Apache Spark and lakehouse platform.", "Large-scale data engineering and machine learning."),
  c("stream-analytics", "Azure Stream Analytics", "Stream Analytics", "Stream-Analytics-Jobs", "Real-time SQL queries over event streams.", "Windowed queries and alerts on telemetry. For live dashboards, use Fabric Real-Time Intelligence."),
  c("data-explorer", "Azure Data Explorer", "Data Explorer", "Azure-Data-Explorer-Clusters", "Fast analytics over logs and time series using KQL.", "Interactive exploration of telemetry."),
  c("fabric", "Microsoft Fabric", "Fabric", null, "Unified analytics platform built on OneLake: lakehouse, warehouse, pipelines and Power BI.", "Microsoft's strategic analytics choice."),

  // ---- Integration ----
  c("service-bus", "Azure Service Bus", "Service Bus", "Azure-Service-Bus", "Enterprise messaging: queues and topics with sessions, transactions and dead-lettering.", "Ordered, reliable business messages."),
  c("event-grid", "Azure Event Grid", "Event Grid", "Event-Grid-Topics", "Routes discrete events to handlers by push, or by pull from a namespace topic.", "React to something that happened."),
  c("event-hubs", "Azure Event Hubs", "Event Hubs", "Event-Hubs", "High-throughput event streaming, Kafka compatible.", "Telemetry and log firehoses."),
  c("apim", "Azure API Management", "API Management", "API-Management-Services", "API gateway with policies, quotas, versions and a developer portal.", "Govern and publish APIs."),
  c("app-config", "Azure App Configuration", "App Configuration", "App-Configuration", "Central store for settings and feature flags, with Key Vault references.", "Shared configuration across services."),
  c("relay", "Azure Relay", "Azure Relay", "Relays", "Lets a cloud app reach one on-premises service without a VPN.", "Hybrid connections from App Service."),

  // ---- Identity and governance ----
  c("entra-id", "Microsoft Entra ID", "Entra ID", "App-Registrations", "Cloud identity provider for users, groups, apps and sign-in.", "Every identity question starts here."),
  c("entra-connect", "Entra Connect Sync", "Connect Sync", "Entra-Connect", "On-premises sync server with the full feature set, such as custom sync rules. It must reach every forest.", "Large or complex AD, over 150,000 objects per domain."),
  c("cloud-sync", "Entra Cloud Sync", "Cloud Sync", "Entra-Connect-Sync", "Lightweight cloud-managed sync agents. Handles disconnected forests.", "Multiple forests or simpler operations."),
  c("entra-ds", "Entra Domain Services", "Domain Services", "Entra-Domain-Services", "Managed domain with LDAP, Kerberos and NTLM. No domain controllers to run.", "Legacy apps that need a domain in Azure."),
  c("conditional-access", "Conditional Access", "Conditional Access", "Conditional-Access", "If-then sign-in policies: require MFA, a compliant device or a trusted location.", "Control how users sign in. Needs Entra ID P1."),
  c("pim", "Privileged Identity Management", "PIM", "Entra-Privleged-Identity-Management", "Just-in-time, time-bound, approved activation of privileged roles.", "Temporary admin access. Needs Entra ID P2."),
  c("id-protection", "Entra ID Protection", "ID Protection", "Entra-ID-Protection", "Detects risky users and sign-ins and feeds the risk into Conditional Access.", "Block or challenge risky sign-ins. Needs P2."),
  c("identity-governance", "Entra ID Governance", "ID Governance", "Identity-Governance", "Access packages, access reviews and lifecycle workflows.", "Prove who has access and why."),
  c("external-id", "Entra External ID", "External ID", "external-id", "Sign-up and sign-in for customers and partners. Successor to Azure AD B2C.", "Customer-facing identity."),
  c("managed-identity", "Managed identity", "Managed Identity", "Entra-Managed-Identities", "An identity Azure creates and rotates for a resource. No secrets in code.", "Any Azure resource calling another."),
  c("app-registration", "App registration", "App Registration", "App-Registrations", "The definition of an application in Entra ID, with its permissions and credentials.", "Apps that sign users in or call APIs."),
  c("users", "Users", "Users", "Users", "Member and guest accounts in the tenant.", ""),
  c("groups", "Groups", "Groups", "Groups", "Security and Microsoft 365 groups, with assigned or dynamic membership.", "Assign access to many people at once."),
  c("mfa", "Multifactor authentication", "MFA", "Multifactor-Authentication", "A second proof at sign-in.", "Enforce it through Conditional Access."),
  c("private-access", "Entra Private Access", "Private Access", "Entra-Private-Access", "Identity-based access to private apps without a traditional VPN.", "Zero trust access to on-premises apps."),
  c("key-vault", "Azure Key Vault", "Key Vault", "Key-Vaults", "Stores secrets, keys and certificates, with soft delete and purge protection.", "Anything secret. Not for backups."),
  c("managed-hsm", "Key Vault Managed HSM", "Managed HSM", "Keys", "Single-tenant hardware security module for keys.", "Regulated workloads that demand a dedicated HSM."),
  c("policy", "Azure Policy", "Azure Policy", "Policy", "Rules that audit, deny, modify or deploy resource configuration.", "Control what can exist. RBAC controls who."),
  c("rbac", "Azure RBAC", "Role Assignment", "Entra-Identity-Roles-and-Administrators", "A role given to an identity at a scope. Assignments inherit downward.", "Control who can do what."),
  c("management-group", "Management group", "Mgmt Group", "Management-Groups", "A container above subscriptions for inherited Policy and RBAC.", "Govern many subscriptions at once."),
  c("subscription", "Subscription", "Subscription", "Subscriptions", "Billing and limit boundary that trusts one Entra tenant.", "Separate environments, teams or cost centres."),
  c("resource-group", "Resource group", "Resource Group", "Resource-Groups", "Logical container for resources that share a lifecycle.", "Deploy, lock and delete things together."),
  c("tags", "Tags", "Tags", "Tags", "Name and value labels on resources. Not inherited.", "Cost reporting and organisation."),
  c("resource-lock", "Resource lock", "Resource Lock", null, "CanNotDelete or ReadOnly. Inherited downward and applies even to Owners.", "Stop accidental deletion or change."),
  c("cost-management", "Microsoft Cost Management", "Cost Management", "Cost-Management", "Cost analysis, exports and alerts across subscriptions.", "See and split the bill."),
  c("budget", "Budget", "Budget", "Cost-Budgets", "A spending threshold that alerts. It does not stop resources by itself.", "Warn before the money runs out."),
  c("advisor", "Azure Advisor", "Advisor", "Advisor", "Recommendations for cost, security, reliability, performance and operations.", "Find idle or mis-sized resources."),
  c("reservations", "Reservations", "Reservations", "Reservations", "A one or three year commitment to a specific resource for a lower price.", "Steady, predictable workloads."),
  c("lighthouse", "Azure Lighthouse", "Lighthouse", "Azure-Lighthouse", "Delegated management of other tenants' resources.", "Service providers managing many customers."),
  c("arc", "Azure Arc", "Azure Arc", "Azure-Arc", "Projects servers and Kubernetes outside Azure into Azure management.", "Policy and monitoring for on-premises machines."),

  // ---- Monitoring, backup and security ----
  c("monitor", "Azure Monitor", "Azure Monitor", "Monitor", "The umbrella for metrics, logs, alerts and insights.", ""),
  c("log-analytics", "Log Analytics workspace", "Log Analytics", "Log-Analytics-Workspaces", "Stores logs and lets you query them with KQL.", "The destination for almost all log data."),
  c("app-insights", "Application Insights", "App Insights", "Application-Insights", "Application performance monitoring: requests, dependencies and traces.", "See what your code is doing."),
  c("alerts", "Alert rule", "Alert Rule", "Alerts", "Watches a metric, log query or activity log and fires an action group.", "Be told when something breaks."),
  c("action-group", "Action group", "Action Group", null, "Who gets notified and what runs when an alert fires.", "Email, SMS, webhook, Function or Logic App."),
  c("dcr", "Data collection rule", "Data Coll. Rule", "Data-Collection-Rules", "Says what the Azure Monitor Agent collects and where it sends it.", "Guest OS logs and performance counters."),
  c("ama", "Azure Monitor Agent", "Monitor Agent", null, "The agent on VMs and Arc servers that collects guest data. Replaces the old agents.", "Any data from inside a VM."),
  c("diagnostic-settings", "Diagnostic settings", "Diagnostic Settings", "Diagnostics-Settings", "Routes a resource's platform logs and metrics to a workspace, storage or Event Hubs.", "Logs from PaaS resources. No agent."),
  c("activity-log", "Activity log", "Activity Log", "Activity-Log", "Subscription-level record of control plane operations, kept 90 days.", "Who created, changed or deleted a resource."),
  c("workbooks", "Azure Workbooks", "Workbooks", "Workbooks", "Interactive reports over logs and metrics.", "Share an investigation or dashboard."),
  c("service-health", "Service Health", "Service Health", "Service-Health", "Azure outages, maintenance and advisories that affect your resources.", "Know when it is Azure, not you."),
  c("sentinel", "Microsoft Sentinel", "Sentinel", "Azure-Sentinel", "Cloud SIEM and SOAR built on a Log Analytics workspace.", "Security detection and response."),
  c("defender", "Microsoft Defender for Cloud", "Defender for Cloud", "Microsoft-Defender-for-Cloud", "Security posture score and workload protection plans.", "Find and fix security gaps."),
  c("recovery-vault", "Recovery Services vault", "Recovery Vault", "Recovery-Services-Vaults", "Backs up VMs, Azure Files and SQL in VMs, and hosts Site Recovery.", "VM backup and disaster recovery."),
  c("backup-vault", "Backup vault", "Backup Vault", "Backup-Vault", "Backs up managed disks, blobs, PostgreSQL and AKS.", "The newer workloads. No overlap with the Recovery Services vault."),
  c("site-recovery", "Azure Site Recovery", "Site Recovery", null, "Continuously replicates VMs to another region or zone and orchestrates failover.", "Low RPO disaster recovery for VMs."),
  c("resource-guard", "Resource Guard", "Resource Guard", "Resource-Guard", "Adds multi-user authorization to destructive vault operations.", "Stop one admin from deleting backups."),
  c("update-manager", "Azure Update Manager", "Update Manager", "Update-Management-Center", "Assesses and schedules OS patching across VMs and Arc servers.", "Patch compliance at scale."),
  c("automation", "Azure Automation", "Automation", "Automation-Accounts", "Runbooks that run on a schedule or a webhook.", "Scripted operational tasks."),
  c("migrate", "Azure Migrate (now Azure Catalyst)", "Azure Migrate", "Azure-Migrate", "Discovers, assesses and migrates servers, databases and web apps.", "Start every migration here."),
  c("dms", "Database Migration Service", "DB Migration Svc", "Azure-Database-Migration-Services", "Moves databases to Azure, online or offline. SQL Server to Azure SQL Database is offline only.", "Minimal-downtime database migration."),

  // ---- AI ----
  c("foundry", "Microsoft Foundry", "Foundry", "AI-Foundry", "The Azure resource and portal for models, agents and Foundry Tools.", "The base of every AI-103 solution."),
  c("foundry-project", "Foundry project", "Foundry Project", "Foundry-Project", "A workspace inside a Foundry resource with its own identity, connections and agents.", "One per app or team."),
  c("foundry-models", "Foundry Models", "Foundry Models", "Foundry-Models", "The model catalog and your model deployments.", "Deploy and call LLMs, small models and embeddings."),
  c("openai", "Azure OpenAI in Foundry Models", "Azure OpenAI", "Azure-OpenAI", "OpenAI models served by Azure, with the same deployment types and guardrails.", "GPT, embedding, image and audio models."),
  c("foundry-agent", "Foundry Agent Service", "Agent Service", "Foundry-Agent-Service", "Managed runtime for prompt agents and hosted agents, with tools and conversations.", "Build and run agents."),
  c("foundry-iq", "Foundry IQ", "Foundry IQ", "Azure-AI-Foundry-IQ", "Managed knowledge bases that agents query, built on Azure AI Search.", "Grounded answers with citations across sources."),
  c("foundry-local", "Foundry Local", "Foundry Local", "Foundry-Local", "Runs small models on the device with a local endpoint.", "Offline or data-never-leaves-the-device apps."),
  c("ai-search", "Azure AI Search", "AI Search", "Cognitive-Search", "Indexes content and retrieves it with keyword, vector, hybrid and semantic ranking. Now named Foundry IQ (Azure AI Search).", "Retrieval for RAG."),
  c("content-safety", "Azure AI Content Safety", "Content Safety", "Content-Safety", "Detects harmful content, prompt attacks and protected material.", "The engine behind Foundry guardrails."),
  c("doc-intelligence", "Azure Document Intelligence", "Doc Intelligence", "Form-Recognizers", "OCR, layout and prebuilt or custom models for documents.", "Invoices, receipts, forms and layout to markdown."),
  c("content-understanding", "Azure Content Understanding", "Content Understand.", null, "Generative analyzers that turn documents, images, audio and video into fields and markdown.", "Mixed content with confidence scores."),
  c("ai-language", "Azure Language", "Language", "Language", "Entities, PII redaction, sentiment, key phrases and summaries for text.", "Deterministic text analytics."),
  c("ai-vision", "Azure Vision", "Vision", "Computer-Vision", "Image tags, objects with bounding boxes and OCR.", "Detection tasks that need coordinates."),
  c("speech", "Azure Speech", "Speech", "Speech-Services", "Speech to text, text to speech and speech translation.", "Voice in and voice out."),
  c("translator", "Azure Translator", "Translator", "Translator-Text", "Translates text and whole documents.", "Many languages at scale."),
  c("ai-gateway", "AI gateway in API Management", "AI Gateway", "AI-Gateway", "API Management policies for token limits, token metrics, caching and model failover.", "Share model capacity fairly between teams."),
  c("machine-learning", "Azure Machine Learning", "Machine Learning", "Azure-Machine-Learning", "Platform for training and deploying your own models.", "Custom model training, not prompt apps."),
  c("bot-service", "Azure Bot Service", "Bot Service", "Bot-Services", "Connects a bot to channels such as Teams and web chat.", "Publish a conversational app to channels."),

  // ---- Security engineering (SC-500) ----
  c("enterprise-app", "Enterprise application", "Enterprise App", "Enterprise-Applications", "The service principal: the local instance of an app in your tenant, where sign-in, assignment and consent are managed.", "Control who can use an app and what it was granted."),
  c("entra-roles", "Microsoft Entra roles", "Entra Roles", "Entra-Identity-Roles-and-Administrators", "Roles over the directory itself: users, groups, apps and policies.", "Admin rights in Entra ID, not on Azure resources."),
  c("custom-role", "Custom role", "Custom Role", "Entra-Identity-Custom-Roles", "A role you define from a chosen set of permissions.", "No built-in role is narrow enough."),
  c("global-secure-access", "Global Secure Access", "Global Secure Access", "Entra-Global-Secure-Access", "Microsoft's security service edge: Entra Private Access and Entra Internet Access.", "Identity-based network access in place of a VPN."),
  c("avnm", "Azure Virtual Network Manager", "Network Manager", "Network-Managers", "Groups virtual networks and applies connectivity and security admin rules to them centrally.", "Rules that every network must follow, whatever its NSGs say."),
  c("firewall-policy", "Azure Firewall Policy", "Firewall Policy", "Azure-Firewall-Policy", "The rule collections and settings of an Azure Firewall, reusable across firewalls.", "One rule set for many firewalls."),
  c("firewall-manager", "Azure Firewall Manager", "Firewall Manager", "Azure-Firewall-Manager", "Central management of firewall policies, secured virtual hubs and DDoS plans.", "Security across many hubs and regions."),
  c("disk-encryption-set", "Disk encryption set", "Disk Encryption Set", "Disk-Encryption-Sets", "Links managed disks to a customer-managed key in Key Vault.", "Server-side disk encryption with your own key."),
  c("defender-easm", "Microsoft Defender External Attack Surface Management", "Defender EASM", "Microsoft-Defender-EASM", "Discovers your internet-facing assets from the outside and finds exposures.", "Find assets nobody knew were public."),
  c("defender-xdr", "Microsoft Defender XDR", "Defender XDR", null, "The unified portal for incidents, advanced hunting and response across identities, endpoints, email, apps and cloud.", "Investigate and hunt across products."),
  c("purview", "Microsoft Purview", "Purview", null, "Data security, governance and compliance: sensitivity labels, DLP, audit and data security posture.", "Know where sensitive data is and who can reach it."),
  c("security-copilot", "Microsoft Security Copilot", "Security Copilot", null, "Generative AI assistant and agents for security work, running on security compute units.", "Speed up investigation and routine security tasks."),
  c("copilot-studio", "Microsoft Copilot Studio", "Copilot Studio", null, "Low-code builder for custom agents.", "Business-built agents that need governing."),
  c("entra-agent-id", "Microsoft Entra Agent ID", "Entra Agent ID", null, "Identities for AI agents in Entra, so agents can be governed and protected like other identities.", "Give every agent its own governed identity."),
  c("machine-configuration", "Azure Machine Configuration", "Machine Config", null, "Audits and enforces OS settings inside Azure and Arc-enabled machines through Azure Policy.", "Keep server settings on a security baseline."),
  c("jit-access", "Just-in-time VM access", "JIT VM Access", null, "Keeps management ports closed and opens them on request for a limited time.", "No standing RDP or SSH exposure."),

  // ---- DevOps ----
  c("azure-devops", "Azure Pipelines", "Azure Pipelines", "Azure-DevOps", "CI/CD pipelines in Azure DevOps.", "Automated build and deployment."),
  c("github-actions", "GitHub Actions", "GitHub Actions", null, "CI/CD workflows in GitHub, signing in to Azure with OIDC.", "Deploy without stored secrets."),
];

export const CARDS = [...AZURE_CARDS, ...GCP_CARDS];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((card) => [card.id, card]));

// A board's own cards win over the catalog. `icon` on a local card borrows a catalog card's icon.
export function resolveCard(board, id) {
  const local = board?.cards?.[id];
  const base = CARD_BY_ID[id];
  if (local) {
    const iconId = local.icon && CARD_BY_ID[local.icon]?.icon ? local.icon : null;
    const vendor = iconId ? CARD_BY_ID[iconId].vendor : null;
    return { id, name: local.name || local.short, short: local.short, what: local.what || "", pick: local.pick || "", code: !!local.code, iconId, vendor };
  }
  if (base) return { ...base, code: false, iconId: base.icon ? base.id : null };
  return { id, name: id, short: id, what: "", pick: "", code: false, iconId: null };
}
