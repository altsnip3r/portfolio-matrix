/**
 * Portfólio — Kessya Wdanmylla
 * Script organizado por blocos para facilitar leitura e manutenção.
 */

/* =========================================================
   1. ELEMENTOS PRINCIPAIS DA PÁGINA
   ========================================================= */

const telaEscolha = document.getElementById("tela-escolha");
const telaTerminal = document.getElementById("tela-terminal");
const telaPortfolio = document.getElementById("tela-portfolio");
const tituloDigitar = document.getElementById("titulo-digitar");
const canvasTerminal = document.getElementById("chuva-matrix");
const canvasFundo = document.getElementById("chuva-matrix-fundo");

const TEXTO_TITULO = "BEM-VINDO AO MEU PORTFÓLIO";
const CARACTERES_MATRIX = "アイウエオカキクケコサシスセソタチツテト0123456789<>/{}*=";

let indiceTitulo = 0;
let temporizadoresTerminal = [];

/* =========================================================
   2. EFEITO DE DIGITAÇÃO NO TÍTULO INICIAL
   ========================================================= */

function iniciarDigitacaoTitulo() {
  if (!tituloDigitar) return;

  tituloDigitar.textContent = "";
  indiceTitulo = 0;
  digitarProximoCaractere();
}

function digitarProximoCaractere() {
  if (!tituloDigitar || indiceTitulo >= TEXTO_TITULO.length) return;

  tituloDigitar.textContent += TEXTO_TITULO.charAt(indiceTitulo);
  indiceTitulo++;
  setTimeout(digitarProximoCaractere, 90);
}

/* =========================================================
   3. CHUVA MATRIX REUTILIZÁVEL (CANVAS HTML5)
   Usada tanto na tela do terminal quanto no fundo do modo Matrix
   ========================================================= */

function criarChuvaMatrix(canvas, opcoes) {
  let idAnimacao = null;
  let colunas = [];

  function configurarTamanho() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const totalColunas = Math.floor(canvas.width / opcoes.tamanhoFonte);
    const maxLinhas = Math.floor(canvas.height / opcoes.tamanhoFonte);

    colunas = Array.from({ length: totalColunas }, () =>
      opcoes.comecarPreenchido
        ? Math.floor(Math.random() * maxLinhas)
        : Math.random() * -40
    );
  }

  function desenharQuadro(contexto) {
    contexto.fillStyle = opcoes.corRastro;
    contexto.fillRect(0, 0, canvas.width, canvas.height);
    contexto.font = `${opcoes.tamanhoFonte}px monospace`;

    for (let i = 0; i < colunas.length; i++) {
      const letra = CARACTERES_MATRIX.charAt(
        Math.floor(Math.random() * CARACTERES_MATRIX.length)
      );

      contexto.fillStyle = opcoes.brilhoExtra && Math.random() > 0.92
        ? "#9effb3"
        : "#00ff41";

      contexto.fillText(letra, i * opcoes.tamanhoFonte, colunas[i] * opcoes.tamanhoFonte);

      if (colunas[i] * opcoes.tamanhoFonte > canvas.height && Math.random() > 0.975) {
        colunas[i] = 0;
      }
      colunas[i]++;
    }
  }

  function aoRedimensionar() {
    if (idAnimacao === null || !canvas) return;
    configurarTamanho();
  }

  function iniciar() {
    if (!canvas) return;
    parar();

    const contexto = canvas.getContext("2d");
    if (!contexto) return;

    configurarTamanho();

    // Se for o fundo, desenha alguns quadros iniciais para já aparecer preenchido
    if (opcoes.comecarPreenchido) {
      contexto.fillStyle = "#040804";
      contexto.fillRect(0, 0, canvas.width, canvas.height);
      for (let k = 0; k < 18; k++) {
        desenharQuadro(contexto);
      }
    }

    // Se o usuário prefere menos movimento, deixa o quadro parado
    if (opcoes.respeitarMovimentoReduzido && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let ultimoTempo = 0;

    function loop(tempoAtual) {
      if (tempoAtual - ultimoTempo >= opcoes.intervaloMs) {
        desenharQuadro(contexto);
        ultimoTempo = tempoAtual;
      }
      idAnimacao = requestAnimationFrame(loop);
    }

    idAnimacao = requestAnimationFrame(loop);
    window.addEventListener("resize", aoRedimensionar);
  }

  function parar() {
    if (idAnimacao !== null) {
      cancelAnimationFrame(idAnimacao);
      idAnimacao = null;
    }
    window.removeEventListener("resize", aoRedimensionar);
  }

  return { iniciar, parar };
}

// Instância 1: chuva rápida da tela de carregamento (terminal)
const chuvaTerminal = criarChuvaMatrix(canvasTerminal, {
  tamanhoFonte: 16,
  corRastro: "rgba(0, 0, 0, 0.08)",
  intervaloMs: 0,
  comecarPreenchido: false,
  brilhoExtra: false,
  respeitarMovimentoReduzido: false
});

// Instância 2: chuva calma e suave no fundo do portfólio Matrix
const chuvaFundo = criarChuvaMatrix(canvasFundo, {
  tamanhoFonte: 15,
  corRastro: "rgba(4, 8, 4, 0.1)",
  intervaloMs: 55,
  comecarPreenchido: true,
  brilhoExtra: true,
  respeitarMovimentoReduzido: true
});

/* =========================================================
   4. TROCA DE TELAS (PÍLULA AZUL, PÍLULA VERMELHA E VOLTAR)
   ========================================================= */

function limparTerminal() {
  temporizadoresTerminal.forEach(clearTimeout);
  temporizadoresTerminal = [];

  for (let i = 1; i <= 4; i++) {
    const linha = document.getElementById(`terminal-linha-${i}`);
    if (linha) linha.textContent = "";
  }
}

// Pílula Azul: abre o portfólio direto no tema claro
function escolherAzul() {
  chuvaTerminal.parar();
  chuvaFundo.parar();
  limparTerminal();

  telaEscolha.classList.add("escondido");
  telaTerminal.classList.add("escondido");
  telaPortfolio.classList.remove("escondido");

  document.body.className = "tema-azul";
  atualizarLinkAtivo();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Pílula Vermelha: exibe o terminal Matrix e depois abre o portfólio escuro
function escolherVermelho() {
  chuvaFundo.parar();
  limparTerminal();

  telaEscolha.classList.add("escondido");
  telaTerminal.classList.remove("escondido");
  document.body.className = "tema-vermelho";

  chuvaTerminal.iniciar();

  const mensagens = [
    "> inicializando sistema...",
    "> carregando perfil...",
    "> autenticando credenciais do desenvolvedor...",
    "> acesso concedido."
  ];

  mensagens.forEach((texto, indice) => {
    const timer = setTimeout(() => {
      const paragrafo = document.getElementById(`terminal-linha-${indice + 1}`);
      if (paragrafo) paragrafo.textContent = texto;
    }, (indice + 1) * 850);

    temporizadoresTerminal.push(timer);
  });

  const tempoTotal = mensagens.length * 850 + 600;
  temporizadoresTerminal.push(setTimeout(abrirPortfolioMatrix, tempoTotal));
}

// Abre o portfólio no modo Matrix (também chamado pelo botão "Pular animação")
function abrirPortfolioMatrix() {
  chuvaTerminal.parar();
  limparTerminal();

  telaTerminal.classList.add("escondido");
  telaPortfolio.classList.remove("escondido");

  chuvaFundo.iniciar();
  atualizarLinkAtivo();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Volta para a tela inicial de escolha das pílulas
function voltarParaEscolha() {
  chuvaTerminal.parar();
  chuvaFundo.parar();
  limparTerminal();

  telaPortfolio.classList.add("escondido");
  telaTerminal.classList.add("escondido");
  telaEscolha.classList.remove("escondido");

  document.body.className = "";
  iniciarDigitacaoTitulo();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* =========================================================
   5. MODAL DE PRÉVIA AMPLIADA DOS PROJETOS
   ========================================================= */

function abrirPreviewProjeto(dados) {
  const modal = document.getElementById("modal-preview");
  if (!modal) return;

  const imagem = document.getElementById("modal-preview-img");
  const titulo = document.getElementById("modal-preview-titulo");
  const descricao = document.getElementById("modal-preview-descricao");
  const linkSite = document.getElementById("modal-preview-site");
  const linkGithub = document.getElementById("modal-preview-github");

  imagem.src = dados.imagem;
  imagem.alt = `Prévia ampliada de ${dados.titulo}`;
  titulo.textContent = dados.titulo;
  descricao.textContent = dados.descricao;
  linkSite.href = dados.site;
  linkGithub.href = dados.github;

  modal.classList.remove("escondido");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function fecharPreviewProjeto() {
  const modal = document.getElementById("modal-preview");
  if (!modal) return;

  modal.classList.add("escondido");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function configurarModalProjetos() {
  const botoesPreview = document.querySelectorAll(".projeto-preview-btn");
  const modal = document.getElementById("modal-preview");

  botoesPreview.forEach((botao) => {
    botao.addEventListener("click", () => {
      abrirPreviewProjeto({
        imagem: botao.dataset.imagem,
        titulo: botao.dataset.titulo,
        descricao: botao.dataset.descricao,
        site: botao.dataset.site,
        github: botao.dataset.github
      });
    });
  });

  // Fecha ao clicar fora da caixa do modal
  if (modal) {
    modal.addEventListener("click", (evento) => {
      if (evento.target === modal) {
        fecharPreviewProjeto();
      }
    });
  }

  // Fecha ao apertar a tecla Escape
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") {
      fecharPreviewProjeto();
    }
  });
}

/* =========================================================
   6. DESTAQUE DO LINK ATIVO NO MENU AO ROLAR A PÁGINA
   ========================================================= */

function atualizarLinkAtivo() {
  if (!telaPortfolio || telaPortfolio.classList.contains("escondido")) return;

  const secoes = document.querySelectorAll("#tela-portfolio section[id]");
  const links = document.querySelectorAll(".navegacao-links a.nav-secao");
  if (!secoes.length || !links.length) return;

  let secaoAtual = secoes[0].id;

  secoes.forEach((secao) => {
    if (secao.getBoundingClientRect().top <= 150) {
      secaoAtual = secao.id;
    }
  });

  // Quando chega ao final da página, marca "Contato" como ativo
  const alturaTotal = document.documentElement.scrollHeight;
  if (alturaTotal > window.innerHeight + 60 && window.innerHeight + window.scrollY >= alturaTotal - 30) {
    secaoAtual = secoes[secoes.length - 1].id;
  }

  links.forEach((link) => {
    link.classList.toggle("ativo", link.dataset.secao === secaoAtual);
  });
}

/* =========================================================
   7. EFEITO 3D NA FOTO DE PERFIL ACOMPANHANDO O MOUSE
   ========================================================= */

function configurarFoto3D() {
  const container = document.getElementById("container-foto-3d");
  const palco = document.getElementById("foto-3d-palco");
  if (!container || !palco) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  container.addEventListener("mousemove", (evento) => {
    const area = container.getBoundingClientRect();
    const x = (evento.clientX - area.left) / area.width;
    const y = (evento.clientY - area.top) / area.height;

    const rotacaoY = (x - 0.5) * 24;
    const rotacaoX = (0.5 - y) * 20;

    palco.style.transition = "transform 0.08s ease-out";
    palco.style.transform = `rotateX(${rotacaoX.toFixed(2)}deg) rotateY(${rotacaoY.toFixed(2)}deg) scale3d(1.03, 1.03, 1.03)`;
    palco.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    palco.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
  });

  container.addEventListener("mouseleave", () => {
    palco.style.transition = "transform 0.55s ease";
    palco.style.transform = "rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
    palco.style.setProperty("--mx", "50%");
    palco.style.setProperty("--my", "40%");
  });
}

/* =========================================================
   8. INICIALIZAÇÃO DA PÁGINA
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  iniciarDigitacaoTitulo();
  configurarModalProjetos();
  configurarFoto3D();
});

window.addEventListener("scroll", atualizarLinkAtivo, { passive: true });

// Funções acessíveis pelos botões do HTML
window.escolherAzul = escolherAzul;
window.escolherVermelho = escolherVermelho;
window.abrirPortfolioMatrix = abrirPortfolioMatrix;
window.voltarParaEscolha = voltarParaEscolha;
window.fecharPreviewProjeto = fecharPreviewProjeto;