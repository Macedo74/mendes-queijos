// ==========================================
// 1. CONFIGURAÇÃO DO ESTABELECIMENTO
// ==========================================

const estabelecimento = {
  nome: "Mendes Queijos",
  whatsapp: "5511965081349"
};

// Endereço do Cloudflare Worker que cria a ordem no Mercado Pago.
const ENDPOINT_PAGAMENTO =
  "https://mendes-queijos-pagamentos.valmirmacedo.workers.dev/criar-pedido";


// ==========================================
// 2. CADASTRO DOS PRODUTOS
// Os IDs precisam corresponder aos IDs cadastrados no Worker.
// Os preços exibidos aqui são apenas para a vitrine.
// O Worker recalcula os valores no servidor.
// ==========================================

const produtos = [
  {
    id: "queijo-minas-meia-cura",
    nome: "Queijo Minas Meia Cura",
    descricao: "Queijo minas meia cura com sabor intenso.",
    preco: 52.00,
    categoria: "queijos",
    imagem: "imagens/Queijo-Meia-Cura.jpg"
  },
  {
    id: "queijo-minas-frescal",
    nome: "Queijo Minas Frescal",
    descricao: "Queijo minas frescal com sabor suave.",
    preco: 35.00,
    categoria: "queijos",
    imagem: "imagens/Queijo-Minas-Frescal.jpg"
  },
  {
    id: "chips-provolone",
    nome: "Chips de Queijo Provolone",
    descricao: "Chips crocantes de queijo provolone.",
    preco: 30.00,
    categoria: "chips",
    imagem: "imagens/Chips-Provolone.jpg"
  },
  {
    id: "goiabada-cascao",
    nome: "Goiabada Cascão",
    descricao: "Goiabada cascão com sabor marcante.",
    preco: 25.00,
    categoria: "goiabadas",
    imagem: "imagens/Goiabada-Cascao.jpg"
  },
  {
    id: "goiabinha",
    nome: "Goiabinha",
    descricao: "Goiabinha com massa leve e recheio de goiabada.",
    preco: 20.00,
    categoria: "doces",
    imagem: "imagens/Goiabinha.jpg"
  },
  {
    id: "ninhos-goiabinha",
    nome: "Ninhos Goiabinha",
    descricao: "Ninhos de goiabinha com massa delicada e recheio de goiabada.",
    preco: 20.00,
    categoria: "doces",
    imagem: "imagens/ninhos-goiabinha.jpg"
  }
];


// ==========================================
// 3. ELEMENTOS DA PÁGINA E CARRINHO
// ==========================================

const listaProdutos = document.getElementById("listaProdutos");
const itensCarrinho = document.getElementById("itensCarrinho");
const valorTotal = document.getElementById("valorTotal");
const quantidadeCarrinho = document.getElementById("quantidadeCarrinho");
const campoBusca = document.getElementById("campoBusca");
const mensagemVazia = document.getElementById("mensagemVazia");

const emailComprador = document.getElementById("emailComprador");
const finalizarPedidoBotao = document.getElementById("finalizarPedido");
const mensagemPagamento = document.getElementById("mensagemPagamento");

let carrinho = [];
let categoriaSelecionada = "todos";


// ==========================================
// 4. FUNÇÕES AUXILIARES
// ==========================================

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function normalizarTexto(texto) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function mostrarMensagemPagamento(texto, tipo = "") {
  mensagemPagamento.textContent = texto;
  mensagemPagamento.className = "mensagem-pagamento";

  if (tipo) {
    mensagemPagamento.classList.add(tipo);
  }
}


// ==========================================
// 5. MOSTRAR PRODUTOS
// ==========================================

function mostrarProdutos() {
  const busca = normalizarTexto(campoBusca.value.trim());

  const produtosFiltrados = produtos.filter(produto => {
    const correspondeCategoria =
      categoriaSelecionada === "todos" ||
      produto.categoria === categoriaSelecionada;

    const correspondeBusca =
      normalizarTexto(produto.nome).includes(busca) ||
      normalizarTexto(produto.descricao).includes(busca);

    return correspondeCategoria && correspondeBusca;
  });

  listaProdutos.innerHTML = "";
  mensagemVazia.hidden = produtosFiltrados.length > 0;

  produtosFiltrados.forEach(produto => {
    const card = document.createElement("article");
    card.className = "produto";

    const imagem = document.createElement("img");
    imagem.src = produto.imagem;
    imagem.alt = produto.nome;
    imagem.loading = "lazy";

    const informacoes = document.createElement("div");
    informacoes.className = "produto-info";

    const nome = document.createElement("h3");
    nome.textContent = produto.nome;

    const descricao = document.createElement("p");
    descricao.textContent = produto.descricao;

    const rodape = document.createElement("div");
    rodape.className = "produto-rodape";

    const preco = document.createElement("span");
    preco.className = "preco";
    preco.textContent = formatarMoeda(produto.preco);

    const botao = document.createElement("button");
    botao.className = "botao-adicionar";
    botao.textContent = "Adicionar";
    botao.type = "button";
    botao.addEventListener("click", () => adicionarAoCarrinho(produto.id));

    rodape.append(preco, botao);
    informacoes.append(nome, descricao, rodape);
    card.append(imagem, informacoes);
    listaProdutos.appendChild(card);
  });
}


// ==========================================
// 6. FILTROS E BUSCA
// ==========================================

document.querySelectorAll(".filtro").forEach(botao => {
  botao.addEventListener("click", () => {
    document.querySelectorAll(".filtro").forEach(item => {
      item.classList.remove("ativo");
    });

    botao.classList.add("ativo");
    categoriaSelecionada = botao.dataset.categoria;
    mostrarProdutos();
  });
});

campoBusca.addEventListener("input", mostrarProdutos);


// ==========================================
// 7. CARRINHO DE COMPRAS
// ==========================================

function adicionarAoCarrinho(id) {
  const produto = produtos.find(item => item.id === id);
  if (!produto) return;

  const itemExistente = carrinho.find(item => item.id === id);

  if (itemExistente) {
    itemExistente.quantidade++;
  } else {
    carrinho.push({
      ...produto,
      quantidade: 1
    });
  }

  atualizarCarrinho();
  mostrarMensagemPagamento("Produto adicionado. Informe seu e-mail para continuar.");
}

function alterarQuantidade(id, alteracao) {
  const item = carrinho.find(produto => produto.id === id);
  if (!item) return;

  item.quantidade += alteracao;

  if (item.quantidade <= 0) {
    carrinho = carrinho.filter(produto => produto.id !== id);
  }

  atualizarCarrinho();
}

function calcularTotal() {
  return carrinho.reduce((total, item) => {
    return total + item.preco * item.quantidade;
  }, 0);
}

function atualizarCarrinho() {
  itensCarrinho.innerHTML = "";

  if (carrinho.length === 0) {
    const vazio = document.createElement("p");
    vazio.className = "carrinho-vazio";
    vazio.textContent = "Seu carrinho está vazio.";
    itensCarrinho.appendChild(vazio);
  } else {
    carrinho.forEach(item => {
      const linha = document.createElement("div");
      linha.className = "item-carrinho";

      const informacoes = document.createElement("div");

      const nome = document.createElement("div");
      nome.className = "item-nome";
      nome.textContent = item.nome;

      const preco = document.createElement("div");
      preco.className = "item-preco";
      preco.textContent = `${formatarMoeda(item.preco)} cada`;

      informacoes.append(nome, preco);

      const controles = document.createElement("div");
      controles.className = "controles-quantidade";

      const diminuir = document.createElement("button");
      diminuir.type = "button";
      diminuir.textContent = "−";
      diminuir.setAttribute("aria-label", `Diminuir ${item.nome}`);
      diminuir.addEventListener("click", () => alterarQuantidade(item.id, -1));

      const quantidade = document.createElement("span");
      quantidade.textContent = item.quantidade;

      const aumentar = document.createElement("button");
      aumentar.type = "button";
      aumentar.textContent = "+";
      aumentar.setAttribute("aria-label", `Aumentar ${item.nome}`);
      aumentar.addEventListener("click", () => alterarQuantidade(item.id, 1));

      controles.append(diminuir, quantidade, aumentar);
      linha.append(informacoes, controles);
      itensCarrinho.appendChild(linha);
    });
  }

  const total = calcularTotal();
  const quantidadeTotal = carrinho.reduce((soma, item) => {
    return soma + item.quantidade;
  }, 0);

  valorTotal.textContent = formatarMoeda(total);
  quantidadeCarrinho.textContent = quantidadeTotal;

  if (carrinho.length === 0) {
    mostrarMensagemPagamento("Adicione produtos ao carrinho para continuar.");
  }
}


// ==========================================
// 8. CRIAR PEDIDO NO MERCADO PAGO
// ==========================================

finalizarPedidoBotao.addEventListener("click", async () => {
  if (carrinho.length === 0) {
    mostrarMensagemPagamento("Adicione pelo menos um produto ao carrinho.", "erro");
    return;
  }

  const email = emailComprador.value.trim().toLowerCase();

  if (!emailComprador.checkValidity() || !email) {
    emailComprador.reportValidity();
    mostrarMensagemPagamento("Informe um e-mail válido para continuar.", "erro");
    emailComprador.focus();
    return;
  }

  // Enviamos somente os IDs e as quantidades.
  // O Worker consulta seu próprio catálogo e calcula os preços.
  const pedido = {
    email,
    items: carrinho.map(item => ({
      id: item.id,
      quantity: item.quantidade
    }))
  };

  finalizarPedidoBotao.disabled = true;
  finalizarPedidoBotao.textContent = "Preparando pagamento...";
  mostrarMensagemPagamento("Estamos criando seu pedido no Mercado Pago. Aguarde...");

  try {
    const resposta = await fetch(ENDPOINT_PAGAMENTO, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(pedido)
    });

    let dados;

    try {
      dados = await resposta.json();
    } catch {
      throw new Error("O servidor retornou uma resposta que não conseguimos interpretar.");
    }

    if (!resposta.ok) {
      throw new Error(dados.erro || "Não foi possível criar o pedido.");
    }

    if (!dados.checkout_url) {
      throw new Error("O Mercado Pago não retornou o endereço do checkout.");
    }

    mostrarMensagemPagamento("Pedido criado. Redirecionando para o Mercado Pago...", "sucesso");

    // O pagamento acontece no ambiente seguro do Mercado Pago.
    window.location.assign(dados.checkout_url);

  } catch (erro) {
    console.error("Erro ao iniciar pagamento:", erro);
    mostrarMensagemPagamento(
      erro.message || "Ocorreu um erro ao iniciar o pagamento. Tente novamente.",
      "erro"
    );
    finalizarPedidoBotao.disabled = false;
    finalizarPedidoBotao.textContent = "Tentar novamente";
  }
});


// ==========================================
// 9. INICIALIZAÇÃO
// ==========================================

mostrarProdutos();
atualizarCarrinho();