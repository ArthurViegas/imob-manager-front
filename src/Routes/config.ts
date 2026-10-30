import type { ReactNode } from "react";

export type RouteType = {
  element: ReactNode,
  state: string,
  index?: boolean,
  path?: string,
  child?: RouteType[],
  group?: string,
  adminOnly?: boolean,
  // Stricter than adminOnly: visible to ADMIN only, not REGIONAL_MASTER
  // (used for org-structural settings such as region/group linking).
  strictAdminOnly?: boolean,
  sidebarProps?: {
    displayText: string,
    icon?: ReactNode;
  };
};