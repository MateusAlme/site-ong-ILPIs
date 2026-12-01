# Movimento Longevo | Site institucional de ONG fictícia

Projeto da disciplina de Introdução à Computação (2026.2).

ONG fictícia que leva programas de exercício físico a idosos de Instituições de Longa Permanência (ILPIs). Página única em HTML5 semântico e CSS3, responsiva com `@media` para celular, tablet e desktop. Na terceira nota o site ganhou JavaScript e passou a buscar dados em duas APIs públicas.

## Estrutura

```
site-ong/
├── index.html
├── css/style.css
├── js/
│   ├── doacao.js       (cotação do dólar e do euro, calculadora de impacto)
│   └── voluntario.js   (validação do formulário e busca de endereço por CEP)
├── fontes/             (Noto Serif Display e Lato)
└── imagens/            (logo, fotos dos projetos, da equipe e dos depoimentos)
```

Todo o JavaScript fica em arquivos separados, chamados no `<head>` com `defer`. Não há script escrito dentro do HTML.

## Funcionalidades em JavaScript (terceira nota)

Escolhemos duas das propostas do enunciado, porque as duas já tinham lugar no site: a caixa de doação e o convite para voluntários.

### 1. Doação em moeda internacional e calculadora de impacto

Arquivo `js/doacao.js`, seção Como Doar.

- Ao abrir a página, o script chama a [AwesomeAPI](https://docs.awesomeapi.com.br/api-de-moedas) com `fetch` no endereço `https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL` e guarda o preço de compra (`bid`) do dólar e do euro.
- A frase abaixo da caixa mostra quanto o valor escolhido vale lá fora, por exemplo "R$ 80,00 equivalem hoje a US$ 14,31 ou € 13,18", com a cotação usada e a hora em que ela foi atualizada.
- A conta é refeita a cada clique nos botões de valor (evento `change`) e a cada tecla no campo Outro (evento `input`).
- Quem digita outro valor também vê quantas horas de aula ele paga. Cada hora custa R$ 20, então R$ 50 pagam 2,5 horas.
- Se a API não responder, o `try/catch` troca a frase por um aviso e o resto da página continua funcionando.

### 2. Formulário "Seja um voluntário" com validação e CEP

Arquivo `js/voluntario.js`, seção Seja um voluntário.

- Cada campo tem uma regra (nome com 3 letras ou mais, e-mail no formato certo, CEP com 8 números, endereço preenchido, UF com 2 letras). A regra roda a cada tecla (evento `input`) e a mensagem de erro aparece ou some na hora.
- O CEP ganha o traço sozinho enquanto a pessoa digita. Quando chega aos 8 números, o script consulta o [ViaCEP](https://viacep.com.br/) em `https://viacep.com.br/ws/CEP/json/` e preenche rua, bairro, cidade e UF.
- CEP que não existe mostra "CEP não encontrado". CEP geral de cidade pequena, como 58900-000, preenche só cidade e UF e pede o resto.
- No envio (evento `submit`), o script confere todos os campos de novo, leva o cursor ao primeiro com erro e, se estiver tudo certo, mostra uma mensagem de agradecimento com o nome da pessoa. O site não tem servidor, então nada é enviado.

### Como o JavaScript muda o HTML e o CSS

- Conteúdo: os textos da conversão, do impacto, dos erros e da mensagem final são escritos com `textContent`. Os campos de endereço são preenchidos pela propriedade `value`.
- Estilo: o script liga e desliga classes com `classList`. As classes `pronto` e `falhou` controlam o bloco da cotação. As classes `valido` e `invalido` pintam a linha do campo de verde ou vermelho e mostram o erro.

## Interações que continuam só em CSS

- Menu do celular e fotos ampliadas: seletor `:target`.
- Frase de impacto dos valores prontos: `:checked` e `:has()`.
- Depoimentos: rolagem lateral com `scroll-snap`.
- Erros do formulário de contato: `:user-invalid`.
- Efeitos ao rolar a página: `animation-timeline`. Navegadores sem suporte mostram tudo parado e visível.

O formulário de contato abre o programa de e-mail (`mailto:`), porque o site não tem servidor.

## Como abrir

Abra o `index.html` no navegador. A cotação e a busca de CEP precisam de internet. O resto funciona sem conexão.

## Créditos

- Cotação de moedas: AwesomeAPI. Endereços: ViaCEP.
- Fontes Noto Serif Display (Google) e Lato (Łukasz Dziedzic), ambas sob a SIL Open Font License 1.1.
- Logo e fotos geradas por IA para este trabalho.
