
import { GoogleGenAI } from "@google/genai";
import { DesignRequest, DesignType } from "../types";

export const generateDesignImage = async (request: DesignRequest): Promise<string> => {
  const modelName = 'gemini-2.5-flash-image';
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const langInstruction = request.language === 'pt' 
    ? "Ensure any text within the image is in Portuguese." 
    : "Ensure any text within the image is in English.";

  let enhancedPrompt = "";
  if (request.type === DesignType.LOGO) {
    enhancedPrompt = `Professional high-end minimalist logo design for "${request.companyName}" in the ${request.industry} industry. Style: ${request.style}. Elements: ${request.prompt}. Iconic, vector-style, clean lines, balanced composition, masterpiece. ${langInstruction}`;
  } else if (request.type === DesignType.ADVERTISING_POSTER) {
    enhancedPrompt = `Cinematic advertising poster for "${request.companyName}" within the ${request.industry} niche. Style: ${request.style}. Content: ${request.prompt}. Professional lighting, 8k resolution, dramatic composition, commercial photography style. ${langInstruction}`;
  } else if (request.type === DesignType.SOCIAL_MEDIA) {
    enhancedPrompt = `Engaging social media advertisement graphic for "${request.companyName}" (${request.industry}). Style: ${request.style}. Description: ${request.prompt}. Modern typography layout, vibrant colors, optimized for digital engagement, high-fidelity trend-setting design. ${langInstruction}`;
  } else if (request.type === DesignType.BRAND_MOCKUP) {
    enhancedPrompt = `Photorealistic brand mockup for "${request.companyName}" in the ${request.industry} sector. Style: ${request.style}. Displaying: ${request.prompt}. Studio lighting, high depth of field, premium quality, professional presentation. ${langInstruction}`;
  }

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: [{ text: enhancedPrompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: request.aspectRatio,
        }
      },
    });

    let imageUrl = "";
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    if (!imageUrl) {
      throw new Error("No image was generated. Please try a different prompt.");
    }

    return imageUrl;
  } catch (error: any) {
    console.error("Gemini Image Generation Error:", error);
    throw error;
  }
};
