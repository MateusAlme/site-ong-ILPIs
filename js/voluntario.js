/* ==========================================================
   Formulário "Seja um voluntário"
   Valida cada campo enquanto a pessoa digita e preenche o
   endereço sozinho a partir do CEP, consultando a API ViaCEP.
   ========================================================== */

const formulario = document.querySelector("#form-voluntario");
const campoCep = document.querySelector("#vol-cep");
const dicaCep = document.querySelector("#dica-cep");
const retorno = document.querySelector("#vol-retorno");

// Uma regra para cada campo. A função recebe o texto digitado e
// devolve a mensagem de erro, ou um texto vazio quando está tudo certo.
const regras = {
  nome: function (valor) {
    return valor.length >= 3 ? "" : "Escreva seu nome, com pelo menos 3 letras.";
  },
  email: function (valor) {
    // algo@algo.algo, sem espaços
    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return formatoEmail.test(valor) ? "" : "Digite um e-mail válido, como nome@email.com.";
  },
  cep: function (valor) {
    return soNumeros(valor).length === 8 ? "" : "O CEP tem 8 números.";
  },
  rua: function (valor) {
    return valor !== "" ? "" : "Informe a rua.";
  },
  numero: function (valor) {
    return valor !== "" ? "" : "Informe o número.";
  },
  bairro: function (valor) {
    return valor !== "" ? "" : "Informe o bairro.";
  },
  cidade: function (valor) {
    return valor !== "" ? "" : "Informe a cidade.";
  },
  uf: function (valor) {
    return /^[A-Za-z]{2}$/.test(valor) ? "" : "Use a sigla, como PB.";
  },
};

// Tira tudo que não é número: "58900-000" vira "58900000"
function soNumeros(texto) {
  return texto.replace(/\D/g, "");
}

// Mostra ou esconde o erro de um campo, trocando as classes do CSS
function marcarCampo(campo, mensagem) {
  const bloco = campo.closest(".campo");
  bloco.querySelector(".erro").textContent = mensagem;
  bloco.classList.toggle("invalido", mensagem !== "");
  bloco.classList.toggle("valido", mensagem === "");
}

// Confere um campo pela regra que tem o mesmo nome dele. Devolve true se passou.
function validarCampo(campo) {
  const regra = regras[campo.name];
  if (regra === undefined) {
    return true;
  }
  const mensagem = regra(campo.value.trim());
  marcarCampo(campo, mensagem);
  return mensagem === "";
}

// Escreve um valor vindo da API no campo e já valida
function preencher(nomeDoCampo, valor) {
  const campo = formulario.elements[nomeDoCampo];
  campo.value = valor;
  validarCampo(campo);
}

// Consulta o ViaCEP e preenche rua, bairro, cidade e UF
async function buscarEndereco(cep) {
  dicaCep.textContent = "Buscando o endereço...";

  try {
    const resposta = await fetch("https://viacep.com.br/ws/" + cep + "/json/");
    const endereco = await resposta.json();

    // Se a pessoa mudou o CEP enquanto a resposta vinha, ignora esta
    if (soNumeros(campoCep.value) !== cep) {
      return;
    }

    // Para um CEP que não existe, o ViaCEP devolve { "erro": "true" }
    if (endereco.erro) {
      marcarCampo(campoCep, "CEP não encontrado. Confira os números.");
      dicaCep.textContent = "";
      return;
    }

    preencher("cidade", endereco.localidade);
    preencher("uf", endereco.uf);

    // CEP geral de cidade pequena vem sem rua e sem bairro
    if (endereco.logradouro !== "") {
      preencher("rua", endereco.logradouro);
      preencher("bairro", endereco.bairro);
      dicaCep.textContent = "Endereço encontrado. Falta só o número.";
      formulario.elements.numero.focus();
    } else {
      dicaCep.textContent = "Este CEP vale para a cidade toda. Complete rua e bairro.";
      formulario.elements.rua.focus();
    }
  } catch (erro) {
    console.error("Falha ao consultar o CEP:", erro);
    dicaCep.textContent = "Não foi possível consultar o CEP agora. Preencha o endereço à mão.";
  }
}

// Evento de digitação: valida o campo que acabou de mudar
formulario.addEventListener("input", function (evento) {
  const campo = evento.target;

  if (campo === campoCep) {
    // Máscara: deixa só números e põe o traço depois do quinto
    let cep = soNumeros(campo.value).slice(0, 8);
    if (cep.length > 5) {
      campo.value = cep.slice(0, 5) + "-" + cep.slice(5);
    } else {
      campo.value = cep;
    }

    dicaCep.textContent = "";
    if (validarCampo(campo)) {
      buscarEndereco(cep);
    }
    return;
  }

  validarCampo(campo);
  retorno.textContent = "";
  retorno.classList.remove("sucesso");
});

// Evento de envio: confere tudo antes de aceitar
formulario.addEventListener("submit", function (evento) {
  // O site não tem servidor, então o envio padrão do navegador é cancelado
  evento.preventDefault();

  let primeiroComErro = null;

  for (const nomeDoCampo in regras) {
    const campo = formulario.elements[nomeDoCampo];
    const passou = validarCampo(campo);
    if (!passou && primeiroComErro === null) {
      primeiroComErro = campo;
    }
  }

  if (primeiroComErro !== null) {
    retorno.classList.remove("sucesso");
    retorno.textContent = "Confira os campos marcados em vermelho.";
    primeiroComErro.focus();
    return;
  }

  const primeiroNome = formulario.elements.nome.value.trim().split(" ")[0];
  const area = formulario.elements.area.selectedOptions[0].textContent;
  const cidade = formulario.elements.cidade.value.trim();
  const uf = formulario.elements.uf.value.trim().toUpperCase();

  retorno.classList.add("sucesso");
  retorno.textContent =
    "Obrigado, " + primeiroNome + "! Anotamos seu interesse em ajudar com " +
    area.toLowerCase() + " em " + cidade + ", " + uf + ".";

  // Limpa o formulário e as marcações de certo e errado
  formulario.reset();
  dicaCep.textContent = "";
  formulario.querySelectorAll(".campo").forEach(function (bloco) {
    bloco.classList.remove("valido", "invalido");
  });
});
