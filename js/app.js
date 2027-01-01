
/* ========================================
   1. FUNÇÕES GERAIS
======================================== */

const $ = s => document.querySelector(s);

const R$ = v => Number(v).toLocaleString("pt-BR", {
  style: "currency",
  currency: "BRL"
});

const DIAS = [
  "domingo",
  "segunda",
  "terça",
  "quarta",
  "quinta",
  "sexta",
  "sábado"
];

let carrinho = [];


/* ========================================
   2. DIAS, DATAS E HORÁRIOS
======================================== */

function diaAtual() {
  const valor = $("#simDia")?.value || "auto";

  return valor === "auto"
    ? new Date().getDay()
    : Number(valor);
}

function dataSimulada() {
  const agora = new Date();
  const dia = diaAtual();
  const hora = $("#simHora")?.value || "";
  const data = new Date(agora);

  data.setDate(
    agora.getDate() + (dia - agora.getDay() + 7) % 7
  );

  if (hora) {
    const [h, m] = hora.split(":").map(Number);
    data.setHours(h, m, 0, 0);
  }

  return data;
}

function localDoDia(dia) {
  return CONFIG.locais.find(
    local => local.dias.includes(dia)
  ) || null;
}

function localHoje() {
  return localDoDia(diaAtual());
}

function horarioAberto(tipo, data = new Date()) {
  const h = CONFIG.horario[tipo];

  if (!h) return false;

  const minutos = data.getHours() * 60 + data.getMinutes();

  return minutos >= h.abre * 60 &&
         minutos < h.fecha * 60;
}


/* ========================================
   3. ATUALIZAR INFORMAÇÕES DA LOJA
======================================== */

function atualizarInfo() {
  const local = localHoje();
  const campoDia = $("#simDia");
  const campoHora = $("#simHora");

  const simulacao =
    (campoDia && campoDia.value !== "auto") ||
    (campoHora && campoHora.value !== "");

  const data = simulacao
    ? dataSimulada()
    : new Date();

  const status = $("#status");

  if (!local) {
    status.textContent = "Fechado neste dia";
    status.className = "status off";

    $("#horario").textContent =
      "Voltamos terça-feira, às 17h.";

    $("#endereco").textContent = "—";
    $("#modos").textContent = "—";

    desenharCarrinho();
    return;
  }

  const hd = CONFIG.horario.delivery;
  const hr = CONFIG.horario.retirada;

  const deliveryAberto =
    local.delivery && horarioAberto("delivery", data);

  const retiradaAberta =
    local.retirada && horarioAberto("retirada", data);

  const aberto = deliveryAberto || retiradaAberta;

  status.textContent = !aberto
    ? "Fechado agora"
    : deliveryAberto && retiradaAberta
      ? "Aberto agora"
      : deliveryAberto
        ? "Aberto para delivery"
        : "Aberto para retirada";

  status.className = `status ${aberto ? "on" : "off"}`;

  $("#horario").textContent =
    `Delivery: ${hd.abre}h às ${hd.fecha}h | Retirada: ${hr.abre}h às ${hr.fecha}h`;

  $("#endereco").textContent = local.endereco;

  $("#modos").textContent = [
    local.delivery ? "Delivery" : "",
    local.retirada ? "Retirada" : ""
  ].filter(Boolean).join(" ou ");

  desenharCarrinho();
}


/* ========================================
   4. CARDÁPIO
======================================== */

function desenharMenu() {
  $("#chips").innerHTML = CONFIG.categorias
    .map(c => `<a class="chip" href="#cat-${c.id}">${c.nome}</a>`)
    .join("");

  $("#menu").innerHTML = CONFIG.categorias.map(c => `
    <h2 id="cat-${c.id}">${c.nome}</h2>

    <div class="grid">
      ${c.produtos.map(p => `
        <article class="card">

          <div class="foto">
            <span>foto do produto</span>
            <img
              src="${p.foto}"
              alt="${p.nome}"
              loading="lazy"
              onerror="this.remove()"
            >
          </div>

          <div class="corpo">
            <h4>${p.nome}</h4>

            <small>
              ${p.volume} · creme, cobertura, fruta e
              ${p.limites.complementos} complementos
            </small>

            <div class="linha">
              <span class="preco">${R$(p.preco)}</span>

              <button
                class="btn-s"
                type="button"
                data-p="${p.id}"
              >
                Montar
              </button>
            </div>
          </div>

        </article>
      `).join("")}
    </div>
  `).join("");

  document.querySelectorAll("[data-p]").forEach(b => {
    b.onclick = () => abrirProduto(b.dataset.p);
  });
}

const achar = id =>
  CONFIG.categorias
    .flatMap(c => c.produtos)
    .find(p => p.id === id);


/* ========================================
   5. OPÇÕES DOS PRODUTOS
======================================== */

function radios(titulo, nome, lista, sem) {
  return `
    <div class="grp">
      <h5>${titulo}</h5>

      <div class="opts">
        ${[sem, ...lista].map((opcao, i) => `
          <label class="opt">
            <input
              type="radio"
              name="${nome}"
              value="${opcao}"
              ${i === 0 ? "checked" : ""}
            >
            <span>${opcao}</span>
          </label>
        `).join("")}
      </div>
    </div>
  `;
}


/* ========================================
   6. MONTAGEM DO AÇAÍ
======================================== */

function abrirProduto(id) {
  let produto = achar(id);
  let quantidade = 1;
  let complementos = {};

  const opcoes = CONFIG.opcoes;
  const sheet = $("#sheetProd");

  const todos = CONFIG.categorias.flatMap(c => c.produtos);

  const somaComplementos = () =>
    Object.values(complementos).reduce((a, b) => a + b, 0);

  const adicionaisSelecionados = () =>
    [...sheet.querySelectorAll("[name=add]:checked")]
      .map(a => CONFIG.adicionais.find(x => x.id === a.value))
      .filter(Boolean);

  const valorSelecionado = nome =>
    sheet.querySelector(`[name="${nome}"]:checked`).value;

  sheet.innerHTML = `
    <button class="x" id="fechaP" type="button" aria-label="Fechar">×</button>

    <h3>Monte seu açaí</h3>

    <div class="grp">
      <h5>Escolha o açaí</h5>

      <div class="opts">
        ${todos.map(p => `
          <label class="opt">
            <input
              type="radio"
              name="acai"
              value="${p.id}"
              ${p.id === produto.id ? "checked" : ""}
            >
            <span>${p.nome} · ${p.volume} · ${R$(p.preco)}</span>
          </label>
        `).join("")}
      </div>
    </div>

    <div id="blocoComp"></div>

    ${radios("Cobertura", "cob", opcoes.coberturas, "Sem cobertura")}

    ${radios("Creme", "creme", opcoes.cremes, "Sem creme")}

    ${radios("Fruta", "fruta", opcoes.frutas, "Sem fruta")}

    <div class="grp">
      <h5>
        Adicionais
        <em>opcional, pago à parte</em>
      </h5>

      <div class="opts">
        ${CONFIG.adicionais.map(a => `
          <label class="opt">
            <input type="checkbox" name="add" value="${a.id}">
            <span>${a.nome} + ${R$(a.preco)}</span>
          </label>
        `).join("")}
      </div>
    </div>

    <div class="grp">
      <h5>Colher</h5>

      <div class="opts">
        <label class="opt">
          <input type="radio" name="colher" value="sim" checked>
          <span>Quero colher</span>
        </label>

        <label class="opt">
          <input type="radio" name="colher" value="nao">
          <span>Sem colher</span>
        </label>
      </div>
    </div>

    <div class="rowb">
      <div class="qty">
        <button id="menos" type="button" aria-label="Menos um">−</button>
        <b id="q">1</b>
        <button id="mais" type="button" aria-label="Mais um">+</button>
      </div>

      <button class="btn-b" id="addC" type="button"></button>
    </div>
  `;

  function desenharComplementos() {
    const max = produto.limites.complementos;
    const total = somaComplementos();

    $("#blocoComp").innerHTML = `
      <div class="grp">
        <h5>
          Complementos
          <em>${total} de ${max} · pode repetir</em>
        </h5>

        ${opcoes.complementos.map((c, i) => `
          <div class="crow">
            <span>${c}</span>

            <div class="qty">
              <button
                type="button"
                data-c="${i}"
                data-d="-1"
                ${!complementos[c] ? "disabled" : ""}
                aria-label="Menos ${c}"
              >−</button>

              <b>${complementos[c] || 0}</b>

              <button
                type="button"
                data-c="${i}"
                data-d="1"
                ${total >= max ? "disabled" : ""}
                aria-label="Mais ${c}"
              >+</button>
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  const totalProduto = () =>
    (
      produto.preco +
      adicionaisSelecionados().reduce((s, a) => s + a.preco, 0)
    ) * quantidade;

  function atualizar() {
    desenharComplementos();

    $("#addC").textContent =
      `Adicionar · ${R$(totalProduto())}`;

    $("#q").textContent = quantidade;
  }

  sheet.onclick = e => {
    const botao = e.target.closest("[data-c]");

    if (!botao) return;

    const nome = opcoes.complementos[Number(botao.dataset.c)];
    const delta = Number(botao.dataset.d);

    if (
      delta > 0 &&
      somaComplementos() >= produto.limites.complementos
    ) return;

    complementos[nome] = Math.max(
      0,
      (complementos[nome] || 0) + delta
    );

    atualizar();
  };

  sheet.onchange = e => {
    if (e.target.name === "acai") {
      produto = achar(e.target.value);

      if (
        somaComplementos() >
        produto.limites.complementos
      ) {
        complementos = {};
      }
    }

    atualizar();
  };

  $("#menos").onclick = () => {
    quantidade = Math.max(1, quantidade - 1);
    atualizar();
  };

  $("#mais").onclick = () => {
    quantidade++;
    atualizar();
  };

  $("#fechaP").onclick = () =>
    $("#ovProd").classList.remove("show");

  $("#addC").onclick = () => {
    const ads = adicionaisSelecionados();

    carrinho.push({
      p: produto,
      qtd: quantidade,
      creme: valorSelecionado("creme"),
      cob: valorSelecionado("cob"),
      fruta: valorSelecionado("fruta"),
      colher: valorSelecionado("colher") === "sim",

      comps: opcoes.complementos
        .filter(c => complementos[c])
        .map(c =>
          complementos[c] > 1
            ? `${complementos[c]}x ${c}`
            : c
        ),

      ads,
      unit: produto.preco +
        ads.reduce((s, a) => s + a.preco, 0)
    });

    $("#ovProd").classList.remove("show");
    desenharCarrinho();
  };

  atualizar();
  $("#ovProd").classList.add("show");
}


/* ========================================
   7. CARRINHO E VALORES
======================================== */

const detalhes = item => [
  item.creme,
  item.cob,
  item.fruta,
  ...item.comps,
  ...item.ads.map(a => "+ " + a.nome),
  item.colher ? "com colher" : "sem colher"
].filter(x => !x.startsWith("Sem")).join(" · ");

let modo = "Retirada";
let pagamento = "PIX";
let troco = "não";
let nome = "";
let trocoValor = "";
let previa = "";

const subtotal = () =>
  carrinho.reduce((s, i) => s + i.unit * i.qtd, 0);

const taxa = () =>
  modo === "Delivery" ? CONFIG.taxaEntrega : 0;


/* ========================================
   8. DESENHAR CARRINHO
======================================== */

function desenharCarrinho() {
  $("#qtdTotal").textContent =
    carrinho.reduce((s, i) => s + i.qtd, 0);

  const local = localHoje();
  const sub = subtotal();
  const tx = taxa();
  const total = sub + tx;

  const deliveryDisponivel =
    !!(local && local.delivery);

  const minimo = CONFIG.pedidoMinimo;

  const aplicaMinimo =
    modo === "Delivery" || minimo.aplicarNaRetirada;

  const faltam =
    aplicaMinimo && sub < minimo.valor
      ? minimo.valor - sub
      : 0;

  const itens = carrinho.map((item, i) => `
    <div class="item">

      <div class="top">
        <span>${item.qtd}x ${item.p.nome}</span>
        <span>${R$(item.unit * item.qtd)}</span>
      </div>

      <small>${detalhes(item)}</small>

      <div class="acoes">
        <div class="qty">
          <button type="button" data-m="${i}">−</button>
          <b>${item.qtd}</b>
          <button type="button" data-a="${i}">+</button>
        </div>

        <button class="link" type="button" data-r="${i}">
          Remover
        </button>
      </div>

    </div>
  `).join("");

  $("#sheetCart").innerHTML = `
    <button class="x" id="fechaC" type="button" aria-label="Fechar">×</button>

    <h3>Seu pedido</h3>

    ${
      carrinho.length
        ? itens
        : `<p class="vazio">Seu carrinho está vazio. Escolha um açaí no cardápio.</p>`
    }

    ${
      carrinho.length
        ? `
          <label class="f">
            Seu nome
            <input
              type="text"
              id="fNome"
              value="${nome.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"
              autocomplete="name"
            >
          </label>

          <div class="f">
            Como vai receber

            <div class="radios">
              ${["Retirada", "Delivery"].map(m => `
                <label class="opt">
                  <input
                    type="radio"
                    name="modo"
                    value="${m}"
                    ${modo === m ? "checked" : ""}
                    ${m === "Delivery" && !deliveryDisponivel ? "disabled" : ""}
                  >
                  <span>${m}</span>
                </label>
              `).join("")}
            </div>

            <small class="muted">
              Delivery: 17h às 20h · Retirada: 17h às 21h.
            </small>

            ${
              !deliveryDisponivel
                ? `<small class="muted">Hoje atendemos somente com retirada.</small>`
                : ""
            }
          </div>

          <div class="f">
            Pagamento

            <div class="radios">
              ${["PIX", "Dinheiro"].map(m => `
                <label class="opt">
                  <input
                    type="radio"
                    name="pag"
                    value="${m}"
                    ${pagamento === m ? "checked" : ""}
                  >
                  <span>${m}</span>
                </label>
              `).join("")}
            </div>
          </div>

          ${
            pagamento === "PIX"
              ? `
                <div class="pix-box">
                  <strong>Chave PIX</strong>

                  <div class="pix-chave" id="pixChave">
                    ${CONFIG.loja.pix}
                  </div>

                  <button class="btn-s" id="copiarPix" type="button">
                    Copiar chave PIX
                  </button>

                  <small id="pixStatus" class="muted" aria-live="polite">
                    Copie a chave para realizar o pagamento pelo seu banco.
                  </small>
                </div>
              `
              : ""
          }

          ${
            pagamento === "Dinheiro"
              ? `
                <div class="f">
                  Precisa de troco?

                  <div class="radios">
                    ${["sim", "não"].map(m => `
                      <label class="opt">
                        <input
                          type="radio"
                          name="troco"
                          value="${m}"
                          ${troco === m ? "checked" : ""}
                        >
                        <span>${m[0].toUpperCase() + m.slice(1)}</span>
                      </label>
                    `).join("")}
                  </div>
                </div>

                ${
                  troco === "sim"
                    ? `
                      <label class="f">
                        Troco para quanto?

                        <input
                          type="number"
                          id="fTroco"
                          min="0.01"
                          step="0.01"
                          inputmode="decimal"
                          value="${trocoValor}"
                        >
                      </label>
                    `
                    : ""
                }
              `
              : ""
          }

          <div class="tot">
            <div>
              <span>Subtotal</span>
              <span>${R$(sub)}</span>
            </div>

            ${
              modo === "Delivery"
                ? `
                  <div>
                    <span>Taxa de entrega</span>
                    <span>${R$(tx)}</span>
                  </div>
                `
                : ""
            }

            <div class="g">
              <span>Total</span>
              <span>${R$(total)}</span>
            </div>
          </div>

          ${
            faltam
              ? `
                <div class="aviso">
                  Pedido mínimo de ${R$(minimo.valor)}.
                  Faltam ${R$(faltam)}.
                </div>
              `
              : ""
          }

          <div class="aviso erro hide" id="erro" role="alert"></div>

          <div class="rowb">
            <button class="btn-b" id="fin" type="button">
              Finalizar pelo WhatsApp
            </button>
          </div>

          ${
            previa
              ? `
                <p class="muted">Prévia da mensagem:</p>
                <pre>${previa}</pre>
              `
              : ""
          }
        `
        : ""
    }
  `;

  ligarCarrinho(faltam);
}


/* ========================================
   9. AÇÕES DO CARRINHO E CÓPIA DO PIX
======================================== */

function ligarCarrinho(faltam) {
  const caixa = $("#sheetCart");

  $("#fechaC").onclick = () =>
    $("#ovCart").classList.remove("show");

  caixa.querySelectorAll("[data-a]").forEach(b => {
    b.onclick = () => {
      carrinho[Number(b.dataset.a)].qtd++;
      previa = "";
      desenharCarrinho();
    };
  });

  caixa.querySelectorAll("[data-m]").forEach(b => {
    b.onclick = () => {
      const i = Number(b.dataset.m);

      if (--carrinho[i].qtd < 1) {
        carrinho.splice(i, 1);
      }

      previa = "";
      desenharCarrinho();
    };
  });

  caixa.querySelectorAll("[data-r]").forEach(b => {
    b.onclick = () => {
      carrinho.splice(Number(b.dataset.r), 1);
      previa = "";
      desenharCarrinho();
    };
  });

  caixa.querySelectorAll("[name=modo]").forEach(r => {
    r.onchange = () => {
      modo = r.value;
      previa = "";
      desenharCarrinho();
    };
  });

  caixa.querySelectorAll("[name=pag]").forEach(r => {
    r.onchange = () => {
      pagamento = r.value;
      previa = "";
      desenharCarrinho();
    };
  });

  caixa.querySelectorAll("[name=troco]").forEach(r => {
    r.onchange = () => {
      troco = r.value;
      previa = "";
      desenharCarrinho();
    };
  });

  const campoNome = $("#fNome");

  if (campoNome) {
    campoNome.oninput = () => nome = campoNome.value;
  }

  const campoTroco = $("#fTroco");

  if (campoTroco) {
    campoTroco.oninput = () => trocoValor = campoTroco.value;
  }

  const copiarPixBtn = $("#copiarPix");

  if (copiarPixBtn) {
    copiarPixBtn.onclick = async () => {
      const chave = CONFIG.loja.pix;
      const status = $("#pixStatus");

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(chave);
        } else {
          const campo = document.createElement("textarea");

          campo.value = chave;
          campo.setAttribute("readonly", "");
          campo.style.position = "absolute";
          campo.style.left = "-9999px";

          document.body.appendChild(campo);
          campo.select();

          const copiou = document.execCommand("copy");

          campo.remove();

          if (!copiou) {
            throw new Error("Não foi possível copiar");
          }
        }

        status.textContent =
          "Chave PIX copiada! Agora é só colar no aplicativo do banco.";

      } catch (erro) {
        status.textContent =
          "Não foi possível copiar automaticamente. Toque e segure a chave para copiar.";
      }
    };
  }

  const finalizarBtn = $("#fin");

  if (finalizarBtn) {
    finalizarBtn.onclick = () => finalizar(faltam);
  }
}


/* ========================================
   10. MONTAR MENSAGEM DO WHATSAPP
======================================== */

function montarMensagem() {
  const sub = subtotal();
  const tx = taxa();
  const total = sub + tx;

  const itens = carrinho.map(item => `
${item.qtd} x ${item.p.nome}
- Tamanho: ${item.p.volume}
- Creme: ${item.creme}
- Cobertura: ${item.cob}
- Fruta: ${item.fruta}
- Complementos: ${item.comps.join(", ") || "nenhum"}
- Adicionais: ${item.ads.map(a => `${a.nome} (${R$(a.preco)})`).join(", ") || "nenhum"}
- Colher: ${item.colher ? "Sim" : "Não"}
  `.trim()).join("\n\n");

  let mensagem =
    `Olá! Quero fazer um pedido no ${CONFIG.loja.nome}! 💜\n\n` +
    `👤 Nome: ${nome}\n\n` +
    `🛒 MEU PEDIDO:\n\n${itens}\n\n` +
    `Subtotal: ${R$(sub)}\n\n` +
    `📍 Modalidade: ${modo}\n`;

  if (modo === "Delivery") {
    mensagem +=
      `\nEndereço completo: (informarei na conversa)\n` +
      `Taxa de entrega: ${R$(tx)}\n`;
  }

  mensagem +=
    `\n💰 Total: ${R$(total)}\n\n` +
    `💳 Forma de pagamento: ${pagamento}\n`;

  if (pagamento === "Dinheiro" && troco === "sim") {
    mensagem += `\n💵 Troco para: ${R$(Number(trocoValor))}\n`;
  }

  return mensagem + "\nAguardo a confirmação do pedido! 💜";
}


/* ========================================
   11. FINALIZAR PEDIDO
======================================== */

function finalizar(faltam) {
  const erro = $("#erro");
  let mensagemErro = "";

  const agora = new Date();
  const localReal = localDoDia(agora.getDay());

  const tipo = modo === "Delivery"
    ? "delivery"
    : "retirada";

  if (!carrinho.length) {
    mensagemErro = "Adicione ao menos um produto.";

  } else if (!nome.trim()) {
    mensagemErro = "Informe seu nome.";

  } else if (!localReal) {
    mensagemErro = "Hoje estamos fechados. Voltamos terça-feira.";

  } else if (!localReal[tipo]) {
    mensagemErro = "Essa modalidade não está disponível hoje.";

  } else if (!horarioAberto(tipo, agora)) {
    mensagemErro = tipo === "delivery"
      ? "O horário de delivery é das 17h às 20h."
      : "O horário de retirada é das 17h às 21h.";

  } else if (faltam) {
    mensagemErro =
      `Pedido mínimo de ${R$(CONFIG.pedidoMinimo.valor)}. Faltam ${R$(faltam)}.`;

  } else if (
    pagamento === "Dinheiro" &&
    troco === "sim" &&
    !(Number(trocoValor) > 0)
  ) {
    mensagemErro = "Informe para quanto precisa de troco.";

  } else if (
    pagamento === "Dinheiro" &&
    troco === "sim" &&
    Number(trocoValor) < subtotal() + taxa()
  ) {
    mensagemErro =
      "O valor do troco precisa ser maior ou igual ao total do pedido.";
  }

  if (mensagemErro) {
    erro.textContent = mensagemErro;
    erro.classList.remove("hide");
    return;
  }

  const texto = montarMensagem();

  if (!CONFIG.loja.whatsapp) {
    previa = texto;
    desenharCarrinho();
    return;
  }

  window.open(
    `https://wa.me/${CONFIG.loja.whatsapp}?text=${encodeURIComponent(texto)}`,
    "_blank",
    "noopener,noreferrer"
  );
}


/* ========================================
   12. INICIALIZAÇÃO E EVENTOS
======================================== */

$("#abrirCarrinho").onclick = () => {
  desenharCarrinho();
  $("#ovCart").classList.add("show");
};

document.querySelectorAll(".ov").forEach(overlay => {
  overlay.addEventListener("click", e => {
    if (e.target === overlay) {
      overlay.classList.remove("show");
    }
  });
});

$("#simDia").onchange = atualizarInfo;
$("#simHora").onchange = atualizarInfo;

desenharMenu();
atualizarInfo();
