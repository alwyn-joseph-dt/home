declare module '*.png' {
    const value: string;
    export = value;
  }
  declare module '*.svg' {
    const value: string;
    export = value;
  }
  declare module '*.jpg' {
    const value: string;
    export = value; 
  }
   
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_LOGIN_APP_URL: string;
  readonly VITE_OFFER_APP_URL: string;
  readonly DEV: boolean;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
   
   