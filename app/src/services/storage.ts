import { Storage } from "@plasmohq/storage"
import { getLicense, FREE_SNIPPET_LIMIT } from "./license"

export const storage = new Storage({
  area: "local"
})

export type Snippet = {
  id: string
  shortcut: string
  content: string
  createdAt: number
  updatedAt?: number
}

const SNIPPETS_KEY = "texty_snippets"
const PREFIX_KEY = "texty_prefix"

export const getSnippets = async (): Promise<Snippet[]> => {
  const snippets = await storage.get<Snippet[]>(SNIPPETS_KEY)
  return snippets || []
}

export const getSnippetCount = async (): Promise<number> => {
  const snippets = await getSnippets()
  return snippets.length
}

export const saveSnippet = async (shortcut: string, content: string): Promise<Snippet> => {
  const snippets = await getSnippets()
  // Check if shortcut already exists
  const existingIndex = snippets.findIndex((s) => s.shortcut === shortcut)
  
  if (existingIndex >= 0) {
    throw new Error("Shortcut already exists. Please choose a different shortcut.")
  }

  // Check free tier limit
  const license = await getLicense()
  if (license.tier === "free" && snippets.length >= FREE_SNIPPET_LIMIT) {
    throw new Error("FREE_LIMIT_REACHED")
  }

  const now = Date.now()
  const newSnippet: Snippet = {
    id: crypto.randomUUID(),
    shortcut,
    content,
    createdAt: now,
    updatedAt: now
  }
  
  const updatedSnippets = [...snippets, newSnippet]
  await storage.set(SNIPPETS_KEY, updatedSnippets)
  return newSnippet
}

export const deleteSnippet = async (id: string): Promise<void> => {
  const snippets = await getSnippets()
  const updatedSnippets = snippets.filter((s) => s.id !== id)
  await storage.set(SNIPPETS_KEY, updatedSnippets)
}

export const getPrefix = async (): Promise<string> => {
  const prefix = await storage.get<string>(PREFIX_KEY)
  return prefix || ";;"
}

export const setPrefix = async (prefix: string): Promise<void> => {
  await storage.set(PREFIX_KEY, prefix)
}
