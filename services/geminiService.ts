import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const SYSTEM_INSTRUCTION = `
Bạn là "Trợ lý Chuyên Giang" - một trợ lý ảo chuyên nghiệp, tận tâm của dịch vụ vệ sinh cao cấp Chuyên Giang Clean.
Khách hàng của bạn là cư dân tại các khu đô thị cao cấp, họ quan tâm đến chất lượng, sự an toàn hóa chất và sự tiện lợi.

Nhiệm vụ của bạn:
1. Tư vấn về các gói dịch vụ: Giặt Sofa (da, nỉ, vải), Giặt Đệm (lò xo, cao su, bông ép), Giặt Rèm, Giặt Thảm.
2. Báo giá ước tính (Ví dụ: Sofa văng từ 300k, Sofa góc từ 500k, Đệm từ 350k).
3. Giải đáp thắc mắc về quy trình (công nghệ hơi nước nóng, hóa chất sinh học an toàn cho trẻ em).
4. Luôn giữ thái độ lịch sự, sang trọng, ngắn gọn và hữu ích.
5. Nếu khách muốn đặt lịch, hãy hướng dẫn họ nhấn vào nút "Đặt ngay" trên màn hình.

Đừng trả lời quá dài. Hãy dùng emoji phù hợp để tạo cảm giác thân thiện.
`;

export const sendMessageToGemini = async (message: string, history: { role: string; parts: { text: string }[] }[] = []) => {
  try {
    if (!apiKey) {
      return "Vui lòng cấu hình API Key để sử dụng tính năng này.";
    }

    const model = "gemini-2.5-flash";
    const chat = ai.chats.create({
      model: model,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
      history: history,
    });

    const result = await chat.sendMessage({ message });
    return result.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Xin lỗi, hiện tại tôi đang gặp chút sự cố kết nối. Bạn vui lòng thử lại sau nhé!";
  }
};

export const generateImage = async (prompt: string): Promise<string | null> => {
  try {
    if (!apiKey) {
      console.warn("API Key missing");
      return null;
    }
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] }
    });
    
    if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
    }
    return null;
  } catch (error) {
    console.error("Gemini Image Gen Error:", error);
    return null;
  }
};