// types/apiBridge.ts

export interface ApiBridgeHeader {
  key: string;
  value: string;
}

export interface ApiBridgeRequest {
  url: string;
  method: string;
  headers: ApiBridgeHeader[];
  body: string;
}
