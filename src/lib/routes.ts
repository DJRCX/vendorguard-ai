export interface AppRoute {
  href: string;
  label: string;
  group: "Product" | "Governance" | "Story";
}

export const ALL_ROUTES: AppRoute[] = [
  { href: "/", label: "Home", group: "Product" },
  { href: "/app", label: "Control Tower", group: "Product" },
  { href: "/features", label: "Features", group: "Product" },
  { href: "/demo-user", label: "Demo User", group: "Product" },
  { href: "/demo-admin", label: "Demo Admin", group: "Product" },
  { href: "/admin", label: "Admin", group: "Governance" },
  { href: "/data", label: "Data", group: "Governance" },
  { href: "/security", label: "Security", group: "Governance" },
  { href: "/architecture", label: "Architecture", group: "Governance" },
  { href: "/audit", label: "Audit", group: "Governance" },
  { href: "/presentation", label: "Presentation", group: "Story" },
  { href: "/pitchdeck", label: "Pitch Deck", group: "Story" },
];

export const APP_TABS = [
  { id: "overview", label: "Overview" },
  { id: "vendors", label: "Vendors" },
  { id: "questionnaires", label: "Questionnaires" },
  { id: "contracts", label: "Contracts" },
  { id: "copilot", label: "Copilot" },
  { id: "renewals", label: "Renewals" },
  { id: "workflows", label: "Workflows" },
  { id: "export", label: "Export" },
] as const;

export type AppTab = (typeof APP_TABS)[number]["id"];
