export const geminiModels = [
	'gemini-4-argon',
	'gemini-3.8-flash',
	'gemini-3.7-flash',
	'gemini-3.6-flash',
	'gemini-3.5-flash',
	'gemini-3.5-flash-lite',
	'gemini-3.1-flash-lite',
] as const

export type GeminiModel = (typeof geminiModels)[number]

export const thinkingLevels = ['minimal', 'low', 'medium', 'high'] as const
export type ThinkingLevel = (typeof thinkingLevels)[number]

export type GeminiSchema = {
	[k: string]: any
}

export type GeminiOptionsBase = {
	apiKey: string
	model: GeminiModel
	systemInstruction?: string | string[]
	previousInteractionId?: string
	thinkingLevel?: ThinkingLevel
	debug?: boolean
	signal?: AbortSignal
}
