import { action } from "./_generated/server";
import { v } from "convex/values";
import { GoogleGenAI } from "@google/genai";
import { stylePrompt } from "@/constants";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const GeneratePodcastProcess = action({
  args: { voiceType: v.string(), voicePrompt: v.string() },
  handler: async (_, args) => {
    async function generateAudio() {
      const config = {
        temperature: 1,
        responseModalities: ["audio"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: args.voiceType,
            },
          },
        },
      };
      const model = "gemini-2.5-flash-preview-tts";
      const contents = [
        {
          role: "user",
          parts: [
            {
              text: `${stylePrompt} + ${args.voicePrompt}`,
            },
          ],
        },
      ];

      const response = await ai.models.generateContentStream({
        model,
        config,
        contents,
      });
      for await (const chunk of response) {
        if (
          !chunk.candidates ||
          !chunk.candidates[0].content ||
          !chunk.candidates[0].content.parts
        ) {
          continue;
        }
        if (chunk.candidates?.[0]?.content?.parts?.[0]?.inlineData) {
          const inlineData = chunk.candidates[0].content.parts[0].inlineData;
          if (!inlineData)
            throw new Error("something went wrong while generating audio");
          return inlineData;
        } else {
          console.log(chunk.text);
        }
      }
    }

    return await generateAudio();
  },
});

