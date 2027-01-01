
const CONFIG = {
  // INFORMAÇÕES DA LOJA
  loja: {
    nome: "Mundo Noah Açaí",
    whatsapp: "86994144710",
    pix: "mairajaciele616@gmail.com"
  },

  // HORÁRIOS DE FUNCIONAMENTO
  horario: {
    delivery: {
      abre: 17,
      fecha: 20
    },

    retirada: {
      abre: 17,
      fecha: 21
    }
  },

  // ENDEREÇOS E DIAS DE FUNCIONAMENTO
  locais: [
    {
      endereco: "Rua Dez, Conjunto Habitar Brasil, 10 — Pedra Mole",
      dias: [2, 3, 4, 5, 6, 0],
      delivery: true,
      retirada: true
    }
  ],

  // TAXA E PEDIDO MÍNIMO
  taxaEntrega: 4,

  pedidoMinimo: {
    valor: 28,
    aplicarNaRetirada: false
  },

  // OPÇÕES DE MONTAGEM
  opcoes: {
    cremes: [
      "Leite Ninho"
    ],

    coberturas: [
      "Leite condensado",
      "Morango",
      "Chocolate"
    ],

    frutas: [
      "Morango",
      "Banana",
      "Kiwi"
    ],

    complementos: [
      "Amendoim",
      "Paçoca",
      "Chocoball",
      "Tub-in de Chocolate",
      "Leite em Pó",
      "Castanha",
      "M&M’s",
      "Granola",
      "Tub-in de Morango"
    ]
  },

  // ADICIONAIS
  adicionais: [
    {
      id: "ovomaltine",
      nome: "Ovomaltine",
      preco: 2
    },
    {
      id: "nutella",
      nome: "Nutella",
      preco: 3
    }
  ],

  // CATEGORIAS E PRODUTOS
  categorias: [
    {
      id: "copos",
      nome: "Copos",

      produtos: [
        {
          id: "mini-pop",
          nome: "Mini Pop",
          volume: "330ml",
          preco: 15,
          limites: {
            complementos: 3
          },
          foto: "assets/produtos/mini-pop.jpeg"
        },

        {
          id: "mundo-noah",
          nome: "Mundo Noah",
          volume: "400ml",
          preco: 16,
          limites: {
            complementos: 4
          },
          foto: "assets/produtos/mundo-noah.jpeg"
        },

        {
          id: "noah-supremo",
          nome: "Noah Supremo",
          volume: "500ml",
          preco: 18.9,
          limites: {
            complementos: 5
          },
          foto: "assets/produtos/noah-supremo.jpeg"
        }
      ]
    },

    {
      id: "tigelas",
      nome: "Tigelas Especiais",

      produtos: [
        {
          id: "noah-mini",
          nome: "Noah Mini",
          volume: "300ml",
          preco: 14,
          limites: {
            complementos: 2
          },
          foto: "assets/produtos/noah-mini.jpeg"
        },

        {
          id: "noah-classica",
          nome: "Noah Clássica",
          volume: "500ml",
          preco: 20.9,
          limites: {
            complementos: 6
          },
          foto: "assets/produtos/noah-classico.jpeg"
        }
      ]
    }
  ]
};
