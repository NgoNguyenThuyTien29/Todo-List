import { GoogleGenAI, Type } from "@google/genai";

const getAiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const suggestSubtasks = async (taskTitle: string): Promise<string[]> => {
  const ai = getAiClient();

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Tôi có một công việc là: "${taskTitle}". Hãy gợi ý cho tôi 3 đến 5 bước nhỏ (subtasks) ngắn gọn để hoàn thành công việc này. Trả về danh sách các chuỗi.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          }
        }
      }
    });

    if (response.text) {
        const parsed = JSON.parse(response.text);
        if (Array.isArray(parsed)) {
            return parsed;
        }
    }
    return ["Không thể tạo gợi ý lúc này."];
  } catch (error) {
    console.error("Gemini API Error:", error);
    return ["Đã xảy ra lỗi khi gọi AI."];
  }
};

export const prioritizeTask = async (title: string, desc: string, dueDate: string): Promise<{priority: string, reasoning: string}> => {
    const ai = getAiClient();

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Phân tích mức độ ưu tiên (LOW, MEDIUM, HIGH) cho công việc: "${title}". Mô tả: "${desc}". Hạn chót: "${dueDate}". Trả về JSON gồm priority và reasoning (lý do ngắn gọn bằng tiếng Việt).`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        priority: { type: Type.STRING, enum: ["LOW", "MEDIUM", "HIGH"] },
                        reasoning: { type: Type.STRING }
                    }
                }
            }
        });
        
        if (response.text) {
             return JSON.parse(response.text);
        }
        return { priority: 'MEDIUM', reasoning: 'Không thể phân tích' };
    } catch (e) {
        console.error(e);
        return { priority: 'MEDIUM', reasoning: 'Lỗi AI' };
    }
}