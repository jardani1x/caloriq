interface LLMFoodResult {
  name: string;
  brand: string | null;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  per: string;
}

const PROMPT_TEMPLATE = (query: string) => `You are a nutrition database. The user searched for: "${query}"

Return ONLY a valid JSON array (no markdown, no explanation) with 1-3 food matches:
[ { "name": "food name", "brand": "brand or null", "calories": 000, "protein": 00.0, "carbs": 00.0, "fat": 00.0, "fiber": 00.0, "per": "100g" } ]

All values are per 100g. Use standard nutritional data. If uncertain, return your best estimate.`;

export async function searchWithLLM(query: string, provider: 'gemini' | 'openai' | 'claude'): Promise<LLMFoodResult[]> {
  const keyMap = {
    gemini: 'llm_gemini_key',
    openai: 'llm_openai_key',
    claude: 'llm_claude_key',
  };
  
  const modelMap = {
    gemini: 'gemini-2.0-flash',
    openai: 'gpt-4o-mini',
    claude: 'claude-haiku-4-5-20251001',
  };

  const apiKey = localStorage.getItem(keyMap[provider]);
  if (!apiKey) throw new Error(`No ${provider} API key`);

  const prompt = PROMPT_TEMPLATE(query);

  let data: unknown;

  if (provider === 'gemini') {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${modelMap.gemini}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );
    const json = await res.json();
    const text = json.candidates?.[0]?.content?.parts?.[0]?.text || '';
    data = JSON.parse(text.replace(/```json|```/g, '').trim());
  } else if (provider === 'openai') {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: modelMap.openai,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    const json = await res.json();
    const text = json.choices?.[0]?.message?.content || '';
    data = JSON.parse(text.replace(/```json|```/g, '').trim());
  } else {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: modelMap.claude,
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    const json = await res.json();
    const text = json.content?.[0]?.text || '';
    data = JSON.parse(text.replace(/```json|```/g, '').trim());
  }

  return data as LLMFoodResult[];
}
