import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Cell, OutputType, PlotConfig } from '../types';

const MODEL_NAME = 'gemini-3-pro-preview';

// Define the schema for the model's response
const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    explanation: {
      type: Type.STRING,
      description: "A markdown formatted explanation of the result. Use LaTeX for math expressions (e.g., $x^2$).",
    },
    hasPlot: {
      type: Type.BOOLEAN,
      description: "Set to true if the user's query requires a data visualization/plot.",
    },
    plotConfig: {
      type: Type.OBJECT,
      description: "Configuration for the plot if hasPlot is true.",
      properties: {
        title: { type: Type.STRING },
        xAxisLabel: { type: Type.STRING },
        yAxisLabel: { type: Type.STRING },
        type: { type: Type.STRING, enum: ['line', 'bar', 'area'] },
        data: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              x: { type: Type.NUMBER, description: "X coordinate value" },
              y: { type: Type.NUMBER, description: "Y coordinate value" }
            },
            required: ["x", "y"]
          }
        }
      },
      required: ["title", "xAxisLabel", "yAxisLabel", "data", "type"]
    }
  },
  required: ["explanation", "hasPlot"]
};

export const evaluateCell = async (
  currentInput: string,
  previousCells: Cell[]
): Promise<{ type: OutputType; markdown?: string; plot?: PlotConfig; error?: string }> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    // Construct context from previous cells to simulate a stateful notebook
    const context = previousCells
      .filter(c => c.output && !c.isExecuting)
      .map((c, i) => `In[${i+1}]: ${c.content}\nOut[${i+1}]: ${c.output?.markdown || '(Visualization)'}`)
      .join('\n\n');

    const prompt = `
      You are the engine for a computational notebook, similar to Mathematica.
      
      CONTEXT FROM PREVIOUS CELLS:
      ${context}

      CURRENT USER QUERY:
      ${currentInput}

      INSTRUCTIONS:
      1. Analyze the user's query. It might be a math problem, a code request, or a general question.
      2. If it is a math problem, solve it step-by-step in the 'explanation' field using Markdown and LaTeX (wrapped in single $ for inline).
      3. If the user asks to PLOT or VISUALIZE something, generate a comprehensive dataset in 'plotConfig.data'. 
         - Ensure 'x' values are sorted.
         - Generate at least 50 points for smooth curves.
      4. If it is a general question, answer concisely.
      
      Output MUST be valid JSON matching the schema.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        thinkingConfig: { thinkingBudget: 2048 } // Allow some reasoning for math
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from Gemini");

    const parsed = JSON.parse(resultText);

    if (parsed.hasPlot && parsed.plotConfig) {
      return {
        type: OutputType.PLOT,
        markdown: parsed.explanation,
        plot: parsed.plotConfig
      };
    } else {
      return {
        type: OutputType.TEXT,
        markdown: parsed.explanation
      };
    }

  } catch (error: any) {
    console.error("Gemini Evaluation Error:", error);
    return {
      type: OutputType.ERROR,
      error: error.message || "An unknown error occurred during evaluation."
    };
  }
};