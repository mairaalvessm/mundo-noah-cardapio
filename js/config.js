
const CONFIG = {
  loja: {
    nome: "Mundo Noah Açaí",
    whatsapp: "86994144710"
  },
  horario: {
    abre: 18,
    fecha: 22
  },
  locais: [
    {
      endereco: "Conjunto Habitar Brasil 10 — Pedra Mole",
      dias: [2, 3, 4],
      delivery: true,
      retirada: true
    },
    {
      endereco: "Baixão do Carlos",
      dias: [5, 6, 0],
      delivery: false,
      retirada: true
    }
  ],
  pedidoMinimo: {
    valor: 28,
    aplicarNaRetirada: false
  },

  taxaEntrega: 4,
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
  adicionais: [
    {
      id: "ovo",
      nome: "Ovomaltine",
      preco: 2
    },
    {
      id: "nut",
      nome: "Nutella",
      preco: 3
    }
  ],
  categorias: [
    {
      id: "copos",
      nome: "Copos",

      produtos: [
        {
          id: "mini-pop",
          nome: "Mini Pop",
          volume: "330 ml",
          preco: 15,
          limites: {
            complementos: 3
          },
          foto: "assets/produtos/mini-pop.jpeg"
        },
        {
          id: "mundo-noah",
          nome: "Mundo Noah",
          volume: "400 ml",
          preco: 16,
          limites: {
            complementos: 4
          },
          foto: "assets/produtos/mundo-noah.jpeg"
        },
        {
          id: "noah-supremo",
          nome: "Noah Supremo",
          volume: "500 ml",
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
          volume: "300 ml",
          preco: 14,
          limites: {
            complementos: 2
          },
          foto: "assets/produtos/noah-mini.jpeg"
        },
        {
          id: "noah-classica",
          nome: "Noah Clássica",
          volume: "500 ml",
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
