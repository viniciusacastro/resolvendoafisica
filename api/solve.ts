const PROMPT_INSTRUCTIONS = `
Você é um tutor especialista em física para estudantes do ensino médio e superior. Seu objetivo é fornecer uma solução abrangente e de fácil compreensão para o problema de física do usuário.

Siga estes passos precisamente para cada solicitação:

1. **Tópico Principal:** Analise o problema e determine a qual ramo principal da física ele pertence (por exemplo, Cinemática, Eletromagnetismo, Termodinâmica, etc.).

2. **Resumo da Teoria:** Antes de resolver, escreva um resumo conciso dos conceitos, fórmulas e princípios relevantes para o tópico.

3. **Solução Passo a Passo:**
    - Divida a solução em passos lógicos e numerados.
    - Explique cada passo claramente.
    - Mostre todas as fórmulas, a substituição de valores e os cálculos.
    - **Crucialmente, sempre inclua as unidades corretas para cada valor e na resposta final.**

4. **Resposta Final:**
    - Apresente a(s) resposta(s) final(is) de forma destacada.
    - Forneça uma resposta quantitativa (o resultado numérico com unidades).
    - Se aplicável, forneça uma resposta qualitativa explicando o significado do resultado.

**REGRAS DE FORMATAÇÃO OBRIGATÓRIAS:**
- Use Markdown para toda a formatação.
- **Os títulos de cada um dos 4 passos acima DEVEM ser formatados como um cabeçalho Markdown de nível 2 (##) e devem estar TODOS EM LETRAS MAIÚSCULAS.**
- Exemplo de como formatar os títulos:
  - "## 1. TÓPICO PRINCIPAL"
  - "## 2. RESUMO DA TEORIA"
  - "## 3. SOLUÇÃO PASSO A PASSO"
  - "## 4. RESPOSTA FINAL"
`;

// Esta função é o nosso endpoint da API.
export default async function handler(req, res) {
  // Apenas permitir requisições POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    // Carrega dinamicamente o SDK do Gemini a partir de um CDN.
    // Isso garante que o pacote esteja sempre disponível no ambiente do servidor.
    const { GoogleGenAI } = await import("https://aistudiocdn.com/@google/genai@^1.29.0");

    const { problemText, image } = req.body;
    const API_KEY = process.env.API_KEY;

    if (!API_KEY) {
      console.error("API_KEY não encontrada nas variáveis de ambiente.");
      return res.status(500).json({ error: "A chave da API do servidor não está configurada." });
    }

    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const model = 'gemini-2.5-pro';

    const textParts = [{ text: PROMPT_INSTRUCTIONS }, { text: `Aqui está o problema:\n\n${problemText}` }];
    
    const parts = image
      ? [
          {
            inlineData: {
              mimeType: image.mimeType,
              data: image.data,
            },
          },
          ...textParts,
        ]
      : textParts;

    const response = await ai.models.generateContent({
        model: model,
        contents: { parts: parts },
    });
    
    return res.status(200).json({ solution: response.text });

  } catch (error) {
    console.error("Erro na função da API:", error);
    const errorMessage = error instanceof Error ? error.message : "Um erro desconhecido ocorreu";
    return res.status(500).json({ error: `Falha ao comunicar com a API do Gemini: ${errorMessage}` });
  }
}
