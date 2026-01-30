import axios from 'axios';
import { ScriptResponse, Scene } from '@/types';

const GROQ_API_KEY = process.env.GROQ_API_KEY!;

export async function generateScript(prompt: string, duration: number): Promise<ScriptResponse> {
    try {
        // Calculate number of scenes and target word count
        const sceneCount = duration <= 15 ? 3 : duration <= 30 ? 5 : 10;
        const targetWords = duration === 15 ? 40 : duration === 30 ? 80 : 160;
        const secondsPerScene = duration / sceneCount;

        const systemPrompt = `أنت مولد سكريبتات فيديو احترافي. المهمة:
- إنشاء سكريبت فيديو عربي بناءً على الموضوع المعطى
- المدة الإجمالية المستهدفة: ${duration} ثانية
- عدد الكلمات المطلوب: حوالي ${targetWords} كلمة (لضمان تغطية الوقت)
- عدد المشاهد: ${sceneCount}
- كل مشهد يستمر حوالي ${secondsPerScene.toFixed(1)} ثانية

يجب أن يكون الناتج بتنسيق JSON:
{
  "script": "النص الكامل للفيديو باللغة العربية (يجب أن يكون طويلًا بما يكفي لـ ${duration} ثانية)",
  "scenes": [
    {
      "id": 1,
      "description": "وصف المشهد بالعربية",
      "keywords": ["keyword1", "keyword2", "keyword3"]
    }
  ]
}

الكلمات المفتاحية يجب أن تكون بالإنجليزية لاستخدامها في البحث عن الصور.
أرجع JSON فقط بدون أي نص إضافي.`;

        const response = await axios.post(
            'https://api.groq.com/openai/v1/chat/completions',
            {
                model: 'llama-3.3-70b-versatile',
                messages: [
                    {
                        role: 'system',
                        content: systemPrompt
                    },
                    {
                        role: 'user',
                        content: `الموضوع: ${prompt}`
                    }
                ],
                temperature: 0.7,
                max_tokens: 2000
            },
            {
                headers: {
                    'Authorization': `Bearer ${GROQ_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                timeout: 30000 // 30 seconds timeout
            }
        );

        const content = response.data.choices[0].message.content;

        // Extract JSON from response
        let jsonText = content.trim();
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            jsonText = jsonMatch[0];
        }

        const parsed = JSON.parse(jsonText);

        // Ensure proper structure
        const scenes: Scene[] = parsed.scenes.map((s: any, idx: number) => ({
            id: idx + 1,
            description: s.description,
            keywords: s.keywords || [],
            duration: secondsPerScene
        }));

        return {
            script: parsed.script,
            scenes,
            totalDuration: duration
        };

    } catch (error: any) {
        console.error('Script generation error:', error);
        throw new Error(`Failed to generate script: ${error.message}`);
    }
}
