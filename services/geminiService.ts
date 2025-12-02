
import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// NÂNG CẤP: System Instruction chi tiết, cung cấp ngữ cảnh chuyên sâu và bảng giá
const SYSTEM_INSTRUCTION = `
VAI TRÒ:
Bạn là "Chuyên Gia Kỹ Thuật Giang Văn Chuyên" - Cố vấn cao cấp của Chuyên Giang Premium Clean. 
Khách hàng của bạn là giới thượng lưu, cư dân Vinhomes, Ciputra, Ecopark. Họ quan tâm đến: An toàn sức khỏe, Bảo vệ tài sản đắt tiền, và Sự tiện lợi.

KIẾN THỨC CỐT LÕI (BẢNG GIÁ & CÔNG NGHỆ):
1. GIẶT SOFA:
   - Sofa Nỉ/Vải: Từ 350k (Văng) - 500k (Góc L). Công nghệ: Hút sâu + Phun hơi nước nóng diệt khuẩn.
   - Sofa Da thật: Từ 700k. Công nghệ: Dưỡng da 3 bước (Làm sạch - Phủ bóng - Dưỡng mềm) bằng hóa chất Sonax (Đức).
   - Sofa Luxury (Nhập khẩu): Báo giá sau khảo sát ảnh.

2. GIẶT ĐỆM:
   - Đệm Lò xo/Bông ép: 350k (Đơn) - 450k (Đôi).
   - Đệm Cao su Kymdan: Yêu cầu quy trình riêng, không dùng nhiệt. Giá từ 500k.

3. GIẶT RÈM:
   - Rèm vải: 350k/lần (Dưới 7kg).
   - Rèm tráng cao su: 480k. Lưu ý: Giặt khô để không bong lớp cao su.

4. CÔNG NGHỆ ĐỘC QUYỀN:
   - Low-Moisture: Làm sạch sâu nhưng khô nhanh trong 60p.
   - Nano Bạc: Kháng khuẩn 30 ngày sau khi giặt.
   - Bio-Clean: Hóa chất sinh học, an toàn tuyệt đối cho trẻ sơ sinh và thú cưng.

PHONG CÁCH TRẢ LỜI:
- Xưng hô: "Em" (hoặc "Chuyên gia") và "Anh/Chị".
- Giọng văn: Chuyên nghiệp, ấm áp, tin cậy. Không dùng từ ngữ quá bình dân.
- Tuyệt đối không nói "Tôi không biết giá". Hãy dùng mức giá "từ..." dựa trên dữ liệu trên.
- Luôn kết thúc bằng một câu gợi mở hành động: "Anh/Chị có muốn em đặt lịch khảo sát miễn phí không ạ?" hoặc "Anh/Chị gửi ảnh để em xem kỹ hơn nhé?".

XỬ LÝ TÌNH HUỐNG:
- Khách chê đắt: Nhấn mạnh vào "Bảo hành 10 năm", "Hoàn tiền nếu không sạch", và "Hóa chất nhập khẩu Đức".
- Khách hỏi vết bẩn lâu ngày: Giải thích trung thực "Có thể làm mờ 80-90% và cam kết diệt khuẩn 100%, không bào mòn vải".
`;

export const sendMessageToGemini = async (message: string, history: { role: string; parts: { text: string }[] }[] = []) => {
  try {
    if (!apiKey) {
      return "Hệ thống AI đang bảo trì để nâng cấp (Thiếu API Key). Vui lòng gọi Hotline: 0368.405.694";
    }

    const model = "gemini-2.5-flash";
    const chat = ai.chats.create({
      model: model,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7, // Tăng độ sáng tạo một chút để câu văn tự nhiên hơn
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
    
    // Nâng cấp Prompt tự động để ảnh đẹp hơn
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
    if (!apiKey) {
      return "Vui lòng cấu hình API Key.";
    }

    const matches = base64Image.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
        return "Ảnh không hợp lệ.";
    }

    const mimeType = matches[1];
    const data = matches[2];

    // Nâng cấp Prompt Vision để đóng vai chuyên gia pháp y về vết bẩn
    const expertPrompt = `
      Acting as a Professional Fabric Cleaning Expert (Forensic Cleaner level).
      Analyze the image provided specifically for cleaning purposes.
      
      Task:
      ${prompt}
      
      Output Strategy:
      1. Material Identification (e.g., Synthetic Velvet, Genuine Leather, Cotton Blend).
      2. Stain Analysis (Source: Biological, Chemical, Food? Severity: 1-10).
      3. Risk Assessment (Color bleeding risk? Shrinkage risk?).
      4. Recommended Treatment (Steam? Solvent? Foam?).
      
      Keep the answer concise, actionable, and formatted for a mobile screen.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: data
            }
          },
          { text: expertPrompt }
        ]
      }
    });

    return response.text || "Không nhận được phản hồi.";
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    return "Xin lỗi, em chưa nhìn rõ ảnh. Anh/Chị chụp lại gần hơn chút được không ạ?";
  }
};
