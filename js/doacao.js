/* ==========================================================
   Doação em moeda internacional
   Busca a cotação do dólar e do euro na AwesomeAPI e mostra
   quanto vale, lá fora, o valor que a pessoa escolheu doar.
   Também calcula quantas horas de aula um valor digitado paga.
   ========================================================== */

const URL_COTACAO = "https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL";
const VALOR_MINIMO = 10;
const CUSTO_HORA_AULA = 20;

// Elementos da página que o script lê ou altera
const caixaDoacao = document.querySelector(".caixa-doacao");
const campoOutroValor = document.querySelector("#v-outro");
const blocoCambio = document.querySelector("#cambio");
const avisoCambio = document.querySelector("#cambio-aviso");
const textoReal = document.querySelector("#cambio-real");
const textoDolar = document.querySelector("#cambio-dolar");
const textoEuro = document.querySelector("#cambio-euro");
const textoFonte = document.querySelector("#cambio-fonte");
const textoImpactoOutro = document.querySelector("#impacto-outro");

// Guarda a cotação depois que a API responde. Enquanto não chega, fica null.
let cotacao = null;

// Devolve o valor da doação em reais. O campo "Outro" vale mais que os botões.
function valorEscolhido() {
  if (campoOutroValor.value !== "") {
    return Number(campoOutroValor.value);
  }
  const botaoMarcado = document.querySelector('input[name="valor"]:checked');
  return Number(botaoMarcado.value);
}

// Escreve um número como dinheiro, por exemplo 14.3 vira "US$ 14,30"
function formatarMoeda(valor, moeda) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: moeda });
}

// Atualiza a frase "R$ 80,00 equivalem hoje a US$ ... ou € ..."
function mostrarConversao() {
  if (cotacao === null) {
    return;
  }

  const reais = valorEscolhido();

  if (reais < VALOR_MINIMO) {
    blocoCambio.classList.remove("pronto");
    avisoCambio.textContent = "Digite um valor a partir de R$ 10 para ver a conversão.";
    return;
  }

  textoReal.textContent = formatarMoeda(reais, "BRL");
  textoDolar.textContent = formatarMoeda(reais / cotacao.dolar, "USD");
  textoEuro.textContent = formatarMoeda(reais / cotacao.euro, "EUR");
  blocoCambio.classList.add("pronto");
}

// Calculadora de impacto para o valor digitado no campo "Outro"
function mostrarImpactoOutro() {
  const reais = Number(campoOutroValor.value);

  if (reais < VALOR_MINIMO) {
    textoImpactoOutro.textContent = "";
    return;
  }

  const horas = reais / CUSTO_HORA_AULA;
  const horasTexto = horas.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
  const palavra = horas === 1 ? "hora" : "horas";

  textoImpactoOutro.textContent =
    " Com " + formatarMoeda(reais, "BRL") + " são " + horasTexto + " " + palavra + " de aula.";
}

// Busca a cotação na API. O await espera a resposta sem travar a página.
async function buscarCotacao() {
  try {
    const resposta = await fetch(URL_COTACAO);

    if (!resposta.ok) {
      throw new Error("A API respondeu com o código " + resposta.status);
    }

    const dados = await resposta.json();

    // "bid" é o preço de compra: quantos reais custa 1 dólar ou 1 euro
    cotacao = {
      dolar: Number(dados.USDBRL.bid),
      euro: Number(dados.EURBRL.bid),
    };

    // A API manda a hora em segundos. O Date do JavaScript trabalha em milissegundos.
    const atualizadoEm = new Date(Number(dados.USDBRL.timestamp) * 1000);
    textoFonte.textContent =
      "Dólar a " + formatarMoeda(cotacao.dolar, "BRL") +
      " e euro a " + formatarMoeda(cotacao.euro, "BRL") +
      ". Cotação de " + atualizadoEm.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) +
      ", pela AwesomeAPI.";

    mostrarConversao();
  } catch (erro) {
    console.error("Falha ao buscar a cotação:", erro);
    blocoCambio.classList.add("falhou");
    avisoCambio.textContent = "Não foi possível buscar a cotação agora. Tente recarregar a página.";
  }
}

// Eventos: trocar o botão de valor ou digitar outro valor refaz as contas
caixaDoacao.addEventListener("change", mostrarConversao);
campoOutroValor.addEventListener("input", function () {
  mostrarConversao();
  mostrarImpactoOutro();
});

buscarCotacao();
