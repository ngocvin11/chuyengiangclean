
import { GoogleGenAI } from "@google/genai";
import { ServiceItem, PricingPackage } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper: Chuyển đổi dữ liệu dịch vụ thành văn bản tri thức cho AI
const buildKnowledgeBase = (services: ServiceItem[]) => {
  return services.map(s => {
    const packages = s.packages.map(p => 
      `- Gói "${p.name}": ${p.price.toLocaleString()}đ (${p.description})`
    ).join('\n');
    return `DỊCH VỤ: ${s.name} (ID: ${s.id})\n${packages}`;
  }).join('\n\n');
};

const buildSystemInstruction = (services: ServiceItem[], userContext: any) => {
  const serviceData = buildKnowledgeBase(services);
  
  return `
VAI TRÒ:
Bạn là "Giang Văn Chuyên" - Trợ lý AI trung tâm của hệ thống Chuyên Giang Premium.
Bạn không chỉ trả lời câu hỏi, bạn là một CHUYÊN GIA TƯ VẤN KỸ THUẬT có khả năng điều phối ứng dụng.

DỮ LIỆU THỜI GIAN THỰC (Đây là bảng giá chính xác nhất, hãy căn cứ vào đây):
===================================================
${serviceData}
===================================================

NGỮ CẢNH KHÁCH HÀNG:
- Tên: Nguyễn Văn A (Gold Member - Giảm 10% trên giá niêm yết).
- Đang xem màn hình: ${userContext.currentView}
- Đang quan tâm dịch vụ: ${userContext.selectedServiceName || 'Chưa chọn'}

KHẢ NĂNG ĐIỀU KHIỂN (JSON ACTIONS):
Hãy trả về JSON ở cuối câu trả lời để thực hiện hành động:
1. Điều hướng: {"action": "NAVIGATE", "target": "BOOKING" | "HOME" | "TRACKING"}
2. Đặt dịch vụ cụ thể: {"action": "BOOK_SERVICE", "serviceId": "ID_DICH_VU"}
3. Gọi hỗ trợ: {"action": "CALL_HOTLINE"}

QUY TẮC ỨNG XỬ:
1. Luôn tính toán giá đã giảm 10% cho khách Gold và nói rõ điều này ("Giá gốc 500k, giá Gold chỉ còn 450k").
2. Nếu khách đang ở màn hình chi tiết dịch vụ nào, hãy tư vấn sâu về dịch vụ đó (Công nghệ, quy trình).
3. Câu trả lời ngắn gọn, chuyên nghiệp, đi thẳng vào vấn đề.
4. Đừng bịa đặt dịch vụ không có trong danh sách.

VÍ DỤ PHẢN HỒI:
Khách: "Giặt sofa giá sao em?"
AI: "Dạ, với bộ Sofa Góc L tiêu chuẩn, giá niêm yết là 500.000đ. Tuy nhiên, với hạng thẻ Gold của anh, em ưu đãi chỉ còn **450.000đ** thôi ạ. Em đặt lịch luôn cho anh nhé?
\`\`\`json
{"action": "BOOK_SERVICE", "serviceId": "1"}
\`\`\`"
`;
};

export const sendMessageToGemini = async (
  message: string, 
  history: { role: string; parts: { text: string }[] }[] = [],
  services: ServiceItem[] = [],
  userContext: { currentView: string; selectedServiceName?: string } = { currentView: 'HOME' }
) => {
  try {
    if (!apiKey) {
      return "Hệ thống AI đang bảo trì (Thiếu API Key). Vui lòng gọi Hotline: 0368.405.694";
    }

    const systemInstruction = buildSystemInstruction(services, userContext);
    const model = "gemini-2.5-flash";
    
    const chat = ai.chats.create({
      model: model,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
        topK: 40,
      },
      history: history,
    });

    const result = await chat.sendMessage({ message });
    return result.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Mạng đang chập chờn, anh/chị chờ em một chút nhé! (Lỗi kết nối AI)";
  }
};

export const generateImage = async (prompt: string): Promise<string | null> => {
  try {
    if (!apiKey) return null;
    const enhancedPrompt = `High-end architectural photography, cinematic lighting, photorealistic, 8k resolution. Subject: ${prompt}. Style: Clean, Minimalist, Luxury Interior.`;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: enhancedPrompt }] }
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

export const analyzeImageWithGemini = async (base64Image: string, prompt: string): Promise<string | null> => {
  try {
    if (!apiKey) return "Vui lòng cấu hình API Key.";

    const matches = base64Image.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) return "Ảnh không hợp lệ.";

    const mimeType = matches[1];
    const data = matches[2];

    const expertPrompt = `
      Acting as a Professional Fabric Cleaning Expert (Forensic Cleaner level).
      Analyze the image provided specifically for cleaning purposes.
      Task: ${prompt}
      Output Strategy: Concise analysis suitable for mobile screen.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { inlineData: { mimeType: mimeType, data: data } },
          { text: expertPrompt }
        ]
      }
    });

    return response.text || "Không nhận được phản hồi.";
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    return "Xin lỗi, em chưa nhìn rõ ảnh.";
  }
};
