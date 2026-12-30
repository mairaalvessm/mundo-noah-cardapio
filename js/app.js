
const $ = s => document.querySelector(s);

const R$ = v => Number(v).toLocaleString("pt-BR", {
  style: "currency",
  currency: "BRL"
});

const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

let carrinho = [];


function diaAtual() {
  const v = $("#simDia").value;
  return v === "auto" ? new Date().getDay() : Number(v);
}

function dataSimulada() {
  const agora = new Date();
  const dia = diaAtual();
  const hora = $("#simHora").value;

  const data = new Date(agora);
  data.setDate(agora.getDate() + (dia - agora.getDay() + 7) % 7);

  if (hora) {
    const [h, m] = hora.split(":").map(Number);
    data.setHours(h, m, 0, 0);
  }

  return data;
}

function localHoje() {
  return CONFIG.locais.find(l => l.dias.includes(diaAtual())) || null;
}

function horarioAberto(tipo, data = new Date()) {
  const h = CONFIG.horario[tipo];
  const agora = data.getHours() * 60 + data.getMinutes();
  const abre = h.abre * 60;
  const fecha = h.fecha * 60;

  return agora >= abre && agora < fecha;
}

function atualizarInfo() {
  const l = localHoje();
  const simulacao = $("#simDia").value !== "auto" ||
                    $("#simHora").value !== "";

  const data = simulacao ? dataSimulada() : new Date();
  const st = $("#status");

  if (!l) {
    st.textContent = "Fechado neste dia";
    st.className = "status off";

    $("#horario").textContent = "Voltamos terça-feira, às 17h";
    $("#endereco").textContent = "—";
    $("#modos").textContent = "—";

    desenharCarrinho();
    return;
  }

  const hd = CONFIG.horario.delivery;
  const hr = CONFIG.horario.retirada;

  const deliveryAberto = l.delivery && horarioAberto("delivery", data);
  const retiradaAberta = l.retirada && horarioAberto("retirada", data);

  const aberto = deliveryAberto || retiradaAberta;

  st.textContent = !aberto
    ? "Fechado agora"
    : deliveryAberto && retiradaAberta
      ? "Aberto agora"
      : deliveryAberto
        ? "Aberto para delivery"
        : "Aberto para retirada";

  st.className = "status " + (aberto ? "on" : "off");

  $("#horario").textContent =
    `Delivery: ${hd.abre}h às ${hd.fecha}h | Retirada: ${hr.abre}h às ${hr.fecha}h`;

  $("#endereco").textContent = l.endereco;
  $("#modos").textContent = "Delivery ou retirada";

  if (!l.delivery && modo === "Delivery") {
    modo = "Retirada";
  }

  desenharCarrinho();
}

  const l = localHoje();
  const sim = $("#simDia").value !== "auto";
  const st = $("#status");

  if (!l) {
    st.textContent = "Fechado hoje";
    st.className = "status off";

    $("#horario").textContent = "Voltamos terça-feira, às 17h";
    $("#endereco").textContent = "—";
    $("#modos").textContent = "—";

    desenharCarrinho();
    return;
  }

  const hd = CONFIG.horario.delivery;
  const hr = CONFIG.horario.retirada;

  const deliveryAberto =
    l.delivery && (sim || horarioAberto("delivery"));

  const retiradaAberta =
    l.retirada && (sim || horarioAberto("retirada"));

  const aberto = deliveryAberto || retiradaAberta;

  st.textContent = !aberto
    ? "Fechado agora"
    : deliveryAberto && retiradaAberta
      ? "Aberto agora"
      : deliveryAberto
        ? "Aberto para delivery"
        : "Aberto para retirada";

  st.className = "status " + (aberto ? "on" : "off");

  $("#horario").textContent =
    `Delivery: ${hd.abre}h às ${hd.fecha}h | Retirada: ${hr.abre}h às ${hr.fecha}h`;

  $("#endereco").textContent = l.endereco;

  $("#modos").textContent = "Delivery ou retirada";

  if (!l.delivery && modo === "Delivery") {
    modo = "Retirada";
  }

  desenharCarrinho();
}

// Menu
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
            <img src="${p.foto}" alt="${p.nome}" onerror="this.remove()">
          </div>

          <div class="corpo">
            <h4>${p.nome}</h4>
            <small>
              ${p.volume} · creme, cobertura, fruta e
              ${p.limites.complementos} complementos
            </small>

            <div class="linha">
              <span class="preco">${R$(p.preco)}</span>
              <button class="btn-s" data-p="${p.id}">Montar</button>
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
  CONFIG.categorias.flatMap(c => c.produtos).find(p => p.id === id);

// Opções de seleção
function radios(t, nome, lista, sem) {
  return `
    <div class="grp">
      <h5>${t}</h5>
      <div class="opts">
        ${[sem, ...lista].map((o, i) => `
          <label class="opt">
            <input type="radio" name="${nome}" value="${o}" ${i === 0 ? "checked" : ""}>
            <span>${o}</span>
          </label>
        `).join("")}
      </div>
    </div>
  `;
}

// Personalização do produto
function abrirProduto(id) {
  let p = achar(id);
  let q = 1;
  let comp = {};

  const o = CONFIG.opcoes;
  const S = $("#sheetProd");
  const todos = CONFIG.categorias.flatMap(c => c.produtos);

  const soma = () => Object.values(comp).reduce((a, b) => a + b, 0);

  const adds = () =>
    [...S.querySelectorAll("[name=add]:checked")]
      .map(a => CONFIG.adicionais.find(x => x.id === a.value));

  const val = n => S.querySelector(`[name=${n}]:checked`).value;

  S.innerHTML = `
    <button class="x" id="fechaP" aria-label="Fechar">×</button>
    <h3>Monte seu açaí</h3>

    <div class="grp">
      <h5>Escolha o açaí</h5>
      <div class="opts">
        ${todos.map(t => `
          <label class="opt">
            <input type="radio" name="acai" value="${t.id}" ${t.id === p.id ? "checked" : ""}>
            <span>${t.nome} · ${t.volume} · ${R$(t.preco)}</span>
          </label>
        `).join("")}
      </div>
    </div>

    <div id="blocoComp"></div>

    ${radios("Cobertura", "cob", o.coberturas, "Sem cobertura")}
    ${radios("Creme", "creme", o.cremes, "Sem creme")}
    ${radios("Fruta", "fruta", o.frutas, "Sem fruta")}

    <div class="grp">
      <h5>Adicionais <em>opcional, pago à parte</em></h5>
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
        <button id="menos" aria-label="Menos um">−</button>
        <b id="q">1</b>
        <button id="mais" aria-label="Mais um">+</button>
      </div>

      <button class="btn-b" id="addC"></button>
    </div>
  `;

  function desenharComp() {
    const max = p.limites.complementos;
    const n = soma();

    S.querySelector("#blocoComp").innerHTML = `
      <div class="grp">
        <h5>Complementos <em>${n} de ${max} · pode repetir</em></h5>

        ${o.complementos.map((c, k) => `
          <div class="crow">
            <span>${c}</span>

            <div class="qty">
              <button data-c="${k}" data-d="-1"
                ${!comp[c] ? "disabled" : ""}
                aria-label="Menos ${c}">−</button>

              <b>${comp[c] || 0}</b>

              <button data-c="${k}" data-d="1"
                ${n >= max ? "disabled" : ""}
                aria-label="Mais ${c}">+</button>
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  const total = () =>
    (p.preco + adds().reduce((s, a) => s + a.preco, 0)) * q;

  function atualizar() {
    desenharComp();
    S.querySelector("#addC").textContent = `Adicionar · ${R$(total())}`;
    S.querySelector("#q").textContent = q;
  }

  S.onclick = e => {
    const b = e.target.closest("[data-c]");
    if (!b) return;

    const c = o.complementos[b.dataset.c];
    const d = Number(b.dataset.d);

    if (d > 0 && soma() >= p.limites.complementos) return;

    comp[c] = Math.max(0, (comp[c] || 0) + d);

    atualizar();
  };

  S.onchange = e => {
    if (e.target.name === "acai") {
      p = achar(e.target.value);

      if (soma() > p.limites.complementos) {
        comp = {};
      }
    }

    atualizar();
  };

  S.querySelector("#menos").onclick = () => {
    q = Math.max(1, q - 1);
    atualizar();
  };

  S.querySelector("#mais").onclick = () => {
    q++;
    atualizar();
  };

  S.querySelector("#fechaP").onclick = () =>
    $("#ovProd").classList.remove("show");

  S.querySelector("#addC").onclick = () => {
    const ad = adds();

    carrinho.push({
      p,
      qtd: q,
      creme: val("creme"),
      cob: val("cob"),
      fruta: val("fruta"),
      colher: val("colher") === "sim",

      comps: o.complementos
        .filter(c => comp[c])
        .map(c => comp[c] > 1 ? `${comp[c]}x ${c}` : c),

      ads: ad,
      unit: p.preco + ad.reduce((s, a) => s + a.preco, 0)
    });

    $("#ovProd").classList.remove("show");
    desenharCarrinho();
  };

  atualizar();
  $("#ovProd").classList.add("show");
}

const detalhes = i => [
  i.creme,
  i.cob,
  i.fruta,
  ...i.comps,
  ...i.ads.map(a => "+ " + a.nome),
  i.colher ? "com colher" : "sem colher"
].filter(x => !x.startsWith("Sem")).join(" · ");

/* ===== CARRINHO E PAGAMENTO ===== */

let modo = "Retirada";
let pag = "PIX";
let troco = "não";
let nome = "";
let trocoVal = "";
let previa = "";

const subtotal = () =>
  carrinho.reduce((s, i) => s + i.unit * i.qtd, 0);

function taxa() {
  return modo === "Delivery" ? CONFIG.taxaEntrega : 0;
}

function desenharCarrinho() {
  $("#qtdTotal").textContent =
    carrinho.reduce((s, i) => s + i.qtd, 0);

  const l = localHoje();
  const sub = subtotal();
  const tx = taxa();
  const tot = sub + tx;

  const delOk = l && l.delivery;

  const min = CONFIG.pedidoMinimo;
  const vale = modo === "Delivery" || min.aplicarNaRetirada;
  const faltam = vale && sub < min.valor ? min.valor - sub : 0;

  const itens = carrinho.map((i, k) => `
    <div class="item">
      <div class="top">
        <span>${i.qtd}x ${i.p.nome}</span>
        <span>${R$(i.unit * i.qtd)}</span>
      </div>

      <small>${detalhes(i)}</small>

      <div class="acoes">
        <div class="qty">
          <button data-m="${k}">−</button>
          <b>${i.qtd}</b>
          <button data-a="${k}">+</button>
        </div>

        <button class="link" data-r="${k}">Remover</button>
      </div>
    </div>
  `).join("");

  $("#sheetCart").innerHTML = `
    <button class="x" id="fechaC" aria-label="Fechar">×</button>
    <h3>Seu pedido</h3>

    ${carrinho.length
      ? itens
      : `<p class="vazio">Seu carrinho está vazio. Escolha um açaí no cardápio.</p>`
    }

    ${carrinho.length ? `
      <label class="f">
        Seu nome
        <input type="text" id="fNome" value="${nome}">
      </label>

      <div class="f">
        Como vai receber

        <div class="radios">
          ${["Retirada", "Delivery"].map(m => `
            <label class="opt">
              <input type="radio" name="modo" value="${m}"
                ${modo === m ? "checked" : ""}
                ${m === "Delivery" && !delOk ? "disabled" : ""}>
              <span>${m}</span>
            </label>
          `).join("")}
        </div>

        <small style="color:var(--mut)">
          Delivery: 18h às 20h · Retirada: 17h às 22h.
        </small>

        ${!delOk
          ? `<small style="color:var(--mut)">Hoje atendemos somente com retirada.</small>`
          : ""
        }
      </div>

      <div class="f">
        Pagamento

        <div class="radios">
          ${["PIX", "Dinheiro"].map(m => `
            <label class="opt">
              <input type="radio" name="pag" value="${m}"
                ${pag === m ? "checked" : ""}>
              <span>${m}</span>
            </label>
          `).join("")}
        </div>
      </div>

      ${pag === "Dinheiro" ? `
        <div class="f">
          Precisa de troco?

          <div class="radios">
            ${["sim", "não"].map(m => `
              <label class="opt">
                <input type="radio" name="troco" value="${m}"
                  ${troco === m ? "checked" : ""}>
                <span>${m[0].toUpperCase() + m.slice(1)}</span>
              </label>
            `).join("")}
          </div>
        </div>

        ${troco === "sim" ? `
          <label class="f">
            Troco para quanto?
            <input type="number" id="fTroco" inputmode="decimal" value="${trocoVal}">
          </label>
        ` : ""}
      ` : ""}

      <div class="tot">
        <div>
          <span>Subtotal</span>
          <span>${R$(sub)}</span>
        </div>

        ${modo === "Delivery" ? `
          <div>
            <span>Taxa de entrega</span>
            <span>${R$(tx)}</span>
          </div>
        ` : ""}

        <div class="g">
          <span>Total</span>
          <span>${R$(tot)}</span>
        </div>
      </div>

      ${faltam ? `
        <div class="aviso">
          Pedido mínimo de ${R$(min.valor)}.
          Faltam ${R$(faltam)}.
        </div>
      ` : ""}

      <div class="aviso erro hide" id="erro"></div>

      <div class="rowb">
        <button class="btn-b" id="fin">Finalizar pelo WhatsApp</button>
      </div>

      ${previa ? `
        <p style="font-size:13px;color:var(--mut)">
          Prévia da mensagem:
        </p>
        <pre>${previa}</pre>
      ` : ""}
    ` : ""}
  `;

  ligarCarrinho(faltam);
}

function ligarCarrinho(faltam) {
  const C = $("#sheetCart");

  C.querySelector("#fechaC").onclick = () =>
    $("#ovCart").classList.remove("show");

  C.querySelectorAll("[data-a]").forEach(b => {
    b.onclick = () => {
      carrinho[b.dataset.a].qtd++;
      previa = "";
      desenharCarrinho();
    };
  });

  C.querySelectorAll("[data-m]").forEach(b => {
    b.onclick = () => {
      const i = carrinho[b.dataset.m];

      if (--i.qtd < 1) {
        carrinho.splice(b.dataset.m, 1);
      }

      previa = "";
      desenharCarrinho();
    };
  });

  C.querySelectorAll("[data-r]").forEach(b => {
    b.onclick = () => {
      carrinho.splice(b.dataset.r, 1);
      previa = "";
      desenharCarrinho();
    };
  });

  C.querySelectorAll("[name=modo]").forEach(r => {
    r.onchange = () => {
      modo = r.value;
      desenharCarrinho();
    };
  });

  C.querySelectorAll("[name=pag]").forEach(r => {
    r.onchange = () => {
      pag = r.value;
      desenharCarrinho();
    };
  });

  C.querySelectorAll("[name=troco]").forEach(r => {
    r.onchange = () => {
      troco = r.value;
      desenharCarrinho();
    };
  });

  const fN = C.querySelector("#fNome");
  if (fN) fN.oninput = () => nome = fN.value;

  const fT = C.querySelector("#fTroco");
  if (fT) fT.oninput = () => trocoVal = fT.value;

  const fin = C.querySelector("#fin");
  if (fin) fin.onclick = () => finalizar(faltam);
}

/* ===== WHATSAPP ===== */

function montarMensagem() {
  const sub = subtotal();
  const tx = taxa();
  const tot = sub + tx;

  const itens = carrinho.map(i => `
${i.qtd} x ${i.p.nome}
- Tamanho: ${i.p.volume}
- Creme: ${i.creme}
- Cobertura: ${i.cob}
- Fruta: ${i.fruta}
- Complementos: ${i.comps.join(", ") || "nenhum"}
- Adicionais: ${i.ads.map(a => a.nome + " (" + R$(a.preco) + ")").join(", ") || "nenhum"}
- Colher: ${i.colher ? "Sim" : "Não"}
  `.trim()).join("\n\n");

  let m = `Olá! Quero fazer um pedido no Mundo Noah! 💜

👤 Nome: ${nome}

🛒 MEU PEDIDO:

${itens}

Subtotal: ${R$(sub)}

📍 Modalidade: ${modo}
`;

  if (modo === "Delivery") {
    m += `
Endereço completo: (informarei na conversa)

Taxa de entrega: ${R$(tx)}
`;
  }

  m += `
💰 Total: ${R$(tot)}

💳 Forma de pagamento: ${pag}
`;

  if (pag === "Dinheiro" && troco === "sim") {
    m += `
💵 Troco para: ${R$(Number(trocoVal))}
`;
  }

  return m + `
Aguardo a confirmação do pedido! 💜`;
}

function finalizar(faltam) {
  const e = $("#erro");
  let msg = "";

  // Confere o dia e endereço reais, sem considerar a prévia
  const hoje = new Date().getDay();

  const localReal = CONFIG.locais.find(l =>
    l.dias.includes(hoje)
  );

  const tipoHorario = modo === "Delivery"
    ? "delivery"
    : "retirada";

  if (!carrinho.length) {
    msg = "Adicione ao menos um produto.";
  } else if (!nome.trim()) {
    msg = "Informe seu nome.";
  } else if (!localReal) {
    msg = "Hoje estamos fechados. Voltamos na terça-feira.";
  } else if (!localReal[tipoHorario]) {
    msg = "Essa modalidade não está disponível hoje.";
  } else if (!horarioAberto(tipoHorario)) {
    msg = modo === "Delivery"
      ? "O horário de delivery é das 18h às 20h."
      : "O horário de retirada é das 17h às 22h.";
  } else if (faltam) {
    msg = `Pedido mínimo de ${R$(CONFIG.pedidoMinimo.valor)}. Faltam ${R$(faltam)}.`;
  } else if (pag === "Dinheiro" && troco === "sim" && !(Number(trocoVal) > 0)) {
    msg = "Informe para quanto precisa de troco.";
  }

  if (msg) {
    e.textContent = msg;
    e.classList.remove("hide");
    return;
  }

  const texto = montarMensagem();

  if (!CONFIG.loja.whatsapp) {
    previa = texto
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;");

    desenharCarrinho();
    return;
  }

  window.open(
    `https://wa.me/${CONFIG.loja.whatsapp}?text=${encodeURIComponent(texto)}`,
    "_blank"
  );
}

/* ===== INÍCIO ===== */

$("#abrirCarrinho").onclick = () => {
  desenharCarrinho();
  $("#ovCart").classList.add("show");
};

document.querySelectorAll(".ov").forEach(o => {
  o.addEventListener("click", e => {
    if (e.target === o) o.classList.remove("show");
  });
});

$("#simDia").onchange = atualizarInfo;
$("#simHora").onchange = atualizarInfo;
desenharMenu();
atualizarInfo();
