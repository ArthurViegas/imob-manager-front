import type { ReactNode } from "react";

export type RouteType = {
  element: ReactNode,
  state: string,
  index?: boolean,
  path?: string,
  child?: RouteType[],
  group?: string,
  adminOnly?: boolean,
  sidebarProps?: {
    displayText: string,
    icon?: ReactNode;
  };
};