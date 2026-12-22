import { Briefcase, Building2, Globe, GraduationCap, LayoutGrid, Server, ShoppingCart, TestTube } from "lucide-react"

/** Service detail pages, used by every menu and the services overview page. */
export const servicePages = [
  { name: "GCCs", href: "/services/gccs", icon: Globe, description: "Hiring and staffing for Global Capability Centers in India" },
  { name: "HTD", href: "/services/htd", icon: GraduationCap, description: "Hire, Train, Deploy: candidates trained for your team before they join" },
  { name: "Professional Consulting", href: "/services/consulting", icon: Briefcase, description: "Consulting and staffing backed by technical screening" },
  { name: "Banking & Financial", href: "/services/banking", icon: Building2, description: "IT services for banks, credit unions and fintech" },
  { name: "Testing Services", href: "/services/testing", icon: TestTube, description: "Quality engineering, test automation and performance testing" },
  { name: "Retail & e-Commerce", href: "/services/retail", icon: ShoppingCart, description: "Omni-channel solutions for stores, kiosks, web and mobile" },
  { name: "Infrastructure", href: "/services/infrastructure", icon: Server, description: "Data center, cloud, network and end-user support" },
]

/** The same list for menus, with the overview page first. */
export const serviceMenuItems = [
  { name: "All Services", href: "/services", icon: LayoutGrid },
  ...servicePages,
]
