// Project list. To add a new project, append one object to this array.
// Fields:
//   title       - project name (required)
//   description - short summary, 1-3 sentences (required)
//   tags        - array of short labels, e.g. technologies (optional)
//   repo        - GitHub repository URL (optional)
//   demo        - live demo URL (optional)
const projects = [
  {
    title: "AutoSense",
    description:
      "[PLACEHOLDER] Short description of AutoSense goes here. The repository is not public yet, so this text could not be generated from its README.",
    tags: ["[tag]", "[tag]"],
    repo: "https://github.com/mertbuzluk/AutoSense",
  },
  {
    title: "AgentShield",
    description:
      "A shared kill-switch network for MCP tools. A proxy between AI agents and their MCP servers hashes each tool manifest and checks it against an on-chain registry on Monad, so when one organisation flags a poisoned tool, a stake-backed review can quarantine it for every connected organisation within moments.",
    tags: ["AI Security", "MCP", "Blockchain", "Monad"],
    repo: "https://github.com/mertbuzluk/agentshield",
    demo: "https://frontend-zeta-rouge-ohcx0mkyiy.vercel.app",
  },
];
