
export const solvePhysicsProblem = async (
  problemText: string,
  image: { data: string; mimeType: string } | null
): Promise<string> => {
  try {
    // Chame nosso próprio endpoint de API seguro em vez da API do Google diretamente.
    const response = await fetch('/api/solve', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ problemText, image }),
    });

    const data = await response.json();

    if (!response.ok) {
      // O 'data.error' virá da nossa função em `api/solve.ts`.
      throw new Error(data.error || "Ocorreu um erro no servidor.");
    }

    return data.solution;
    
  } catch (error) {
    console.error("Erro ao chamar o endpoint da API:", error);
    if (error instanceof Error) {
        throw new Error(`Falha na comunicação com o nosso servidor: ${error.message}`);
    }
    throw new Error("Ocorreu um erro desconhecido na comunicação com o servidor.");
  }
};
