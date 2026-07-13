declare module '*.css' {
  const content: Record<string, string>
  export default content
}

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
  }
}
