export interface DevToolsRouteInfo {
  pathname: string;
  search: string;
}

export declare function getDevToolsRouteInfo(): DevToolsRouteInfo | null;
