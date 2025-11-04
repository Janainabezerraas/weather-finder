/**
 * Salva e recupera dados da API com tempo de expiração.
 * @param {string} key - Chave única para armazenar os dados.
 * @param {Function} fetchFunction - Função assíncrona que busca os dados da API.
 * @param {number} ttl - Tempo de expiração em milissegundos (ex: 10 min = 600000).
 * @returns {Promise<any>} - Retorna os dados (do cache ou da API).
 */
async function fetchWithCache(key, fetchFunction, ttl = 600000) {
  const now = Date.now();

  // 🗂️ 1. Tenta recuperar do cache
  const cached = localStorage.getItem(key);
  if (cached) {
    const parsed = JSON.parse(cached);

    // Se o cache ainda é válido, retorna os dados salvos
    if (now < parsed.expiry) {
      console.log(`📦 Dados de '${key}' carregados do cache.`);
      return parsed.data;
    }

    // Se expirou, remove o item
    localStorage.removeItem(key);
  }

  // 🌐 2. Faz nova requisição via fetchFunction()
  console.log(`🌍 Buscando novos dados para '${key}'...`);
  const data = await fetchFunction();

  // 💾 3. Armazena no cache com hora de expiração
  localStorage.setItem(
    key,
    JSON.stringify({
      data,
      expiry: now + ttl // define o tempo limite
    })
  );

  return data;
}
