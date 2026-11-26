import {GoogleGenAI, Type} from '@google/genai'
import {GeminiOptionsBase, GeminiSchema} from './core.js'
import {
	InvalidApiKeyError,
	isInvalidApiKeyError,
	isModelUnavailableError,
	isRateLimitError,
	ModelUnavailableError,
	RateLimitError,
} from './errors.js'

export async function askGemini<T extends object>(
	input: string,
	options: GeminiOptionsBase & {
		schema: GeminiSchema
	},
): Promise<{
	output: T | undefined
	previousInteractionId: string
}>

export async function askGemini(
	input: string,
	options: GeminiOptionsBase & {
		schema?: undefined
	},
): Promise<{
	output: string | undefined
	previousInteractionId: string
}>

export async function askGemini(
	input: string,
	options: GeminiOptionsBase & {
		schema?: GeminiSchema
	},
) {
	const {
		apiKey,
		model,
		thinkingLevel: thinking_level = 'medium',
		systemInstruction,
		previousInteractionId: previous_interaction_id,
		schema,
		debug,
	} = options

	const ai = new GoogleGenAI({apiKey})

	const system_instruction = Array.isArray(systemInstruction)
		? systemInstruction
				.map((instruction) => instruction.trim())
				.filter(Boolean)
				.join('\n')
		: systemInstruction?.trim()

	const generation_config = {
		max_output_tokens: 65536,
		thinking_level,
	}

	if (debug) {
		console.log(`
=======================
Gemini request
=======================
input:
${input}

model:
${model}

thinking level:
${thinking_level}

previous interaction id:
${previous_interaction_id ?? 'none'}

system instruction:
${system_instruction ?? 'none'}

schema:
${schema ? JSON.stringify(schema, null, 2) : 'none'}
=======================
`)
	}

	try {
		const response = await ai.interactions.create(
			{
				previous_interaction_id,
				model,
				generation_config,
				input,
				system_instruction,
				...(schema
					? {
							response_format: {
								type: 'text',
								mime_type: 'application/json',
								schema,
							},
						}
					: {}),
			},
			{
				signal: options.signal,
			},
		)

		return {
			output: response.output_text
				? schema
					? JSON.parse(response.output_text)
					: response.output_text
				: undefined,
			previousInteractionId: response.id,
		}
	} catch (error) {
		if (isInvalidApiKeyError(error)) {
			throw new InvalidApiKeyError(error.message)
		}

		if (isRateLimitError(error)) {
			throw new RateLimitError()
		}

		if (isModelUnavailableError(error)) {
			throw new ModelUnavailableError(error.message, model)
		}

		throw error
	}
}

export {InvalidApiKeyError, ModelUnavailableError, RateLimitError, Type}
