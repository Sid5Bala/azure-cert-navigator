export default {
  id: "pick-the-disk-encryption",
  num: 14,
  domain: "compute",
  layout: "list",
  title: "Pick the disk protection",
  tagline: "Keys, temp disks, TPMs and boot: match the need.",
  brief:
    "Wingtip is reviewing how its VMs and disks are protected. Each requirement points at one option, and one of them is about boot integrity rather than encryption. Pick the one that fits.",
  requirements: [
    "Do not use an option that is being retired",
    "Choose the least work that meets the need",
    "Know what each option does not cover",
  ],
  nodes: [
    { id: "default", role: "Every managed disk encrypted at rest, with nothing to set up", hint: "Already on. Uses keys Microsoft manages." },
    { id: "cmk", role: "Policy says we must hold and rotate the disk key ourselves", hint: "The key lives in your vault and the disks are pointed at it through a resource." },
    { id: "host", role: "Temp disk and caches must be encrypted too, with no guest work", hint: "Encryption happens on the host the VM runs on." },
    { id: "conf", role: "The key must be bound to the VM's TPM and hidden from the host", hint: "Needs a special VM type with hardware-isolated memory." },
    { id: "boot", role: "Stop boot kits and rootkits from loading at startup", hint: "Protects the boot chain. It encrypts nothing." },
  ],
  cards: {
    "sse-pmk": { short: "SSE, platform keys", name: "Server-side encryption, platform-managed keys", what: "Always on for OS and data disks. Does not cover the temp disk or caches.", icon: "managed-disk" },
    "sse-cmk": { short: "SSE, your own key", name: "Server-side encryption, customer-managed key", what: "Disks encrypted with your Key Vault key, through a disk encryption set.", icon: "disk-encryption-set" },
    "enc-host": { short: "Encryption at host", what: "Also encrypts temp disk, caches and data flowing to storage. The temp disk uses platform keys only.", icon: "managed-disk" },
    "conf-disk": { short: "Confidential disk", name: "Confidential disk encryption", what: "On a confidential VM, OS disk keys are bound to the VM's TPM and hidden from the host.", icon: "vm" },
    "trusted-launch": { short: "Trusted launch", what: "Gen2 VM security type with Secure Boot and a vTPM. Protects boot integrity. Not disk encryption.", icon: "vm" },
    ade: { short: "Disk Encryption ADE", name: "Azure Disk Encryption", what: "BitLocker or DM-Crypt inside the guest. Uses VM CPU and retires 15 September 2028.", icon: "managed-disk" },
    "kv-alone": { short: "Key Vault alone", what: "Stores keys. By itself it encrypts no disk.", icon: "key-vault" },
    "lock-card": { short: "Resource lock", what: "Blocks deleting or changing a resource. It does not encrypt anything." },
  },
  slots: {
    default: "sse-pmk",
    cmk: "sse-cmk",
    host: "enc-host",
    conf: "conf-disk",
    boot: "trusted-launch",
  },
  notes: {
    default: "Server-side encryption with platform-managed keys is always on. There is nothing to enable, but it skips the temp disk and caches.",
    cmk: "A disk encryption set ties your Key Vault key to the disks. You control the key and its rotation.",
    host: "Encryption at host covers temp disks and caches on the host, and it is the new-VM choice over ADE.",
    conf: "Confidential disk encryption binds the OS disk key to the VM's TPM, so the host cannot read it.",
    boot: "Trusted launch uses Secure Boot and a vTPM to stop boot kits. It is a boot-integrity feature, not disk encryption.",
  },
  decoys: [
    { card: "ade", why: "Azure Disk Encryption retires on 15 September 2028, after which its encrypted disks fail to unlock on reboot. It also uses VM CPU." },
    { card: "kv-alone", why: "Key Vault holds the key. A disk encryption set or a VM extension still has to use it, so Key Vault alone encrypts nothing." },
    { card: "lock-card", why: "A lock stops someone deleting or editing the resource. It does not encrypt data and does not cover the data plane." },
  ],
  trap: "Trusted launch is not encryption, and platform-key encryption skips the temp disk. ADE is retiring: new VMs use encryption at host.",
  takeaways: [
    "Platform keys: default. Own key: disk encryption set.",
    "Temp disk and caches: encryption at host.",
    "Key bound to the TPM: confidential VM. Boot kits: Trusted launch.",
  ],
  curveballs: [
    {
      twist: "Defender for Cloud shows the VM disks as Unhealthy even though they are encrypted at rest.",
      affects: ["default"],
      answer: "Server-side encryption alone is reported as Unhealthy. Turn on encryption at host, which Defender reports as healthy, and keep the disks otherwise unchanged.",
    },
    {
      twist: "The solution must also rotate the customer-managed key every year without a manual step.",
      affects: ["cmk"],
      answer: "Add a rotation policy to the key in Key Vault. Rotation re-wraps the data keys and does not re-encrypt the data. The vault needs soft delete and purge protection, and the identity that rotates needs the Crypto Officer role.",
    },
  ],
  review: [
    {
      node: "cmk",
      text: "The key sits in Key Vault, so the disks are encrypted with our own key.",
      flaw: { why: "Key Vault only stores the key. Nothing uses it until a disk encryption set points the disks at it.", fix: "Create a disk encryption set and attach the disks to it." },
    },
    { node: "default", text: "Disks on a newly created VM are already encrypted at rest with platform-managed keys." },
    {
      node: "host",
      text: "Encryption at host encrypts the temp disk with our customer-managed key.",
      flaw: { why: "The temp disk supports platform-managed keys only.", fix: "Accept platform keys for the temp disk and keep the customer-managed key for the disks." },
    },
    { node: "conf", text: "A confidential VM with confidential disk encryption binds the OS disk key to the VM's TPM." },
    {
      node: "boot",
      text: "Trusted launch is on, so the data disks are encrypted with a key tied to the TPM.",
      flaw: { why: "Trusted launch protects the boot chain only. It does not encrypt disks.", fix: "Use confidential disk encryption for TPM-bound disk keys." },
    },
    { node: "boot", text: "Trusted launch is the default for new Gen2 VMs and adds no VM price." },
  ],
};
