declare module '*.css' {
  const content: Record<string, string>
  export default content
}

/// <reference types="vite-plugin-pwa/client" />

interface Window {
  api: {
    getProjects: (filters: any, page: number, pageSize: number) => Promise<any>
    searchProjects: (query: string, filters: any, page: number, pageSize: number) => Promise<any>
    getProjectDetail: (id: number) => Promise<any>
    getTags: () => Promise<string[]>
    getLanguages: () => Promise<string[]>
    getAppVersion: () => Promise<string>
    archiveData: () => Promise<boolean>
    saveShareCard: (base64Data: string, filename: string) => Promise<{ success: boolean; path?: string; error?: string }>
    onUpdateAvailable: (cb: (data: any) => void) => void
    onUpdateProgress: (cb: (data: any) => void) => void
    onUpdateDownloaded: (cb: () => void) => void
    onUpdateError: (cb: (data: any) => void) => void
    installUpdate: () => void
  }
}
