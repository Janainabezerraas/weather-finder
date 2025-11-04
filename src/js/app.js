// ============================
// 🌍 Função para buscar coordenadas da cidade
// ============================
async function getCoordinates(city) {
  city = city.trim();

  // ❌ Impede números e caracteres inválidos
  if (!/^[A-Za-zÀ-ÿ\s]+$/.test(city)) {
    throw new Error("Por favor, insira um nome de cidade válido (somente letras).");
  }

  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=10&language=pt&format=json`
  );
  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error("Cidade não encontrada.");
  }

  const match = data.results.find(result =>
    result.feature_code &&
    result.feature_code.startsWith("PPL") &&
    result.name.toLowerCase().includes(city.toLowerCase())
  );

  if (!match) {
    throw new Error("Cidade não encontrada ou não é um local válido.");
  }

  return {
    latitude: match.latitude,
    longitude: match.longitude,
    name: match.name,
    country: match.country || "País desconhecido",
    admin1: match.admin1 || null
  };
}

// ============================
// 🌤️ Função para buscar o clima (otimizada)
// ============================
async function getWeather(latitude, longitude) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m&timezone=auto`;
  const response = await fetch(url);
  const data = await response.json();

  if (!data.current || typeof data.current.temperature_2m === "undefined") {
    throw new Error("Não foi possível obter os dados do clima.");
  }

  return data.current.temperature_2m;
}

// ============================
// 🔄 Conversão de unidades
// ============================
function cToF(celsius) {
  return (celsius * 9 / 5 + 32).toFixed(1);
}

function fToC(fahrenheit) {
  return ((fahrenheit - 32) * 5 / 9).toFixed(1);
}

// ============================
// ⚙️ Função principal
// ============================
document.addEventListener("DOMContentLoaded", () => {
  const searchBtn = document.querySelector('#searchBtn');
  const result = document.querySelector('#result');
  const input = document.querySelector('#city');
  const toggleUnitBtn = document.querySelector('#toggleUnit');

  // 🔘 Unidade padrão (carrega do localStorage ou começa em Celsius)
  let currentUnit = localStorage.getItem('unit') || 'C';
  updateToggleButton();

  // Função para atualizar o texto do botão
  function updateToggleButton() {
    toggleUnitBtn.textContent = currentUnit === 'C' ? "Mostrar °F" : "Mostrar °C";
  }

  // Função para alternar unidade
  toggleUnitBtn.addEventListener('click', () => {
    currentUnit = currentUnit === 'C' ? 'F' : 'C';
    localStorage.setItem('unit', currentUnit);
    updateToggleButton();

    // Se já houver resultado mostrado, atualiza-o
    const tempMatch = result.textContent.match(/([-]?\d+(\.\d+)?)°/);
    if (tempMatch) {
      let tempValue = parseFloat(tempMatch[1]);
      tempValue = currentUnit === 'F' ? cToF(tempValue) : fToC(tempValue);
      result.textContent = result.textContent.replace(/([-]?\d+(\.\d+)?)°[CF]/, `${tempValue}°${currentUnit}`);
    }
  });

  // 🔍 Busca de clima ao clicar
  searchBtn.addEventListener('click', async () => {
    const city = input.value.trim();
    if (!city) {
      result.textContent = "Por favor, digite o nome de uma cidade.";
      return;
    }

    try {
      result.textContent = "Buscando...";
      const coords = await getCoordinates(city);
      let temperatureC = await getWeather(coords.latitude, coords.longitude);
      let temperature = currentUnit === 'C' ? temperatureC : cToF(temperatureC);

      let locationInfo = `${coords.name}`;
      if (coords.admin1) locationInfo += `, ${coords.admin1}`;
      locationInfo += ` - ${coords.country}`;

      result.textContent = `Temperatura atual em ${locationInfo}: ${temperature}°${currentUnit}`;
    } catch (error) {
      result.textContent = "Erro: " + error.message;
    }
  });
});
