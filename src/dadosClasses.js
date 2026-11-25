export const DADOS_CLASSES = {
  Feiticeiro: {
    nome: "Feiticeiro",
    caminhos: [
      {
        id: "Conjurador",
        label: "Conjurador (Atributo-chave: Magia)",
        grupo: "CONJURADOR",
      },
      {
        id: "Combatente",
        label: "Combatente (Atributo-chave: Destreza)",
        grupo: "LINHA_DE_FRENTE",
      },
    ],
    grupoPadrao: "CONJURADOR",
    niveis: {
      1: {
        titulo: "Gravura Arcana e Caminho",
        descricao:
          "Gravura Arcana (passiva): não guarda magias na mente, grava em itens (itens encantados, pergaminho ou grimório). Só conjura as magias gravadas nos itens que carrega; se ficar sem o item, não as usa até recuperá-lo. Regrava em descanso longo. Magia é o atributo de conjuração. Escolhe o caminho (Conjurador ou Combatente). Grava Mísseis Mágicos e 2 truques arcanos.",
      },
      2: {
        titulo: "Conjuração Veloz",
        pontosAtributo: 1,
        descricao:
          "Recebe +1 em um atributo. Conjuração Veloz (passiva): uma vez por turno, conjura uma magia gravada de até 2º círculo como ação bônus.",
      },
      3: {
        titulo: "Nova Gravura",
        descricao: "Grava 1 magia arcana.",
      },
      4: {
        titulo: "Tatuagem Arcana",
        descricao:
          "Recebe a perícia Grimório Tatuado (ou +4 SP se já a tiver). Magias tatuadas nunca se perdem nem podem ser desarmadas.",
      },
      5: {
        titulo: "Gravura Instável",
        pontosAtributo: 1,
        descricao:
          "Recebe +1 em um atributo. Grava 1 truque. Gravura Instável: uma vez por combate, conjura uma magia gravada sem gastar PM. A gravação se apaga e só volta num descanso longo.",
      },
      6: {
        titulo: "2º Círculo ou Multiclasse",
        tokenMulticlasse: true,
        descricao:
          "Escolha um: Token de troca de classe OU grava 1 magia arcana e libera o 2º círculo.",
      },
      7: {
        titulo: "Magia de Caminho",
        descricao:
          "Conjurador recebe Raio Ardente. Combatente recebe Arma Mágica.",
        porCaminho: {
          Conjurador: "Recebe a magia Raio Ardente.",
          Combatente: "Recebe a magia Arma Mágica.",
        },
      },
      8: {
        titulo: "Item Vinculado",
        descricao:
          "Grava 1 magia arcana. Item Vinculado (passiva): vincula uma arma ou artefato. Volta à mão com ação bônus em até 6 casas, e a arma vinculada conta como mágica (pode ser até uma lâmina média).",
      },
      9: {
        titulo: "Aprimoramento Arcano",
        pontosAtributo: 1,
        descricao: "+1 em um atributo. Grava 1 magia arcana.",
      },
      10: {
        titulo: "Maestria de Caminho",
        descricao:
          "Conjurador — Eco Arcano: 1x por combate, repete magia de até 2º círculo em outro alvo por 0 PM. Combatente — Lâmina Ressonante (passiva): arma vinculada causa +2d6 de dano arcano em todo golpe.",
        porCaminho: {
          Conjurador:
            "Eco Arcano: uma vez por combate, ao conjurar uma magia de até 2º círculo, repete-a em outro alvo sem gastar PM.",
          Combatente:
            "Lâmina Ressonante (passiva): a arma vinculada causa +2d6 de dano arcano em todo golpe.",
        },
      },
      11: {
        titulo: "3º Círculo e Relâmpago",
        descricao:
          "Libera o 3º círculo. Grava 1 truque arcano. Recebe a magia Relâmpago.",
      },
      12: {
        titulo: "Evolução ou Multiclasse",
        tokenMulticlasse: true,
        pontosAtributoSeManter: 1,
        descricao: "Escolha um: Token de troca de classe OU +1 em um atributo.",
      },
      13: {
        titulo: "Mestre da Gravura",
        descricao:
          "Uma vez por descanso longo, regrava uma magia como ação bônus, mesmo em combate, trocando-a por outra do mesmo círculo ou inferior.",
      },
      14: {
        titulo: "Conjuração Veloz Aprimorada",
        descricao:
          "Conjuração Veloz passa a valer para magias de até 3º círculo.",
      },
      15: {
        titulo: "Evolução de Atributo",
        pontosAtributo: 1,
        descricao: "+1 em um atributo.",
      },
      16: {
        titulo: "4º Círculo",
        descricao: "Libera o 4º círculo. Grava 1 magia arcana.",
      },
      17: {
        titulo: "Expansão de Gravuras",
        descricao: "Grava 1 truque e 1 magia arcanas.",
      },
      18: {
        titulo: "Ápice do Aprendizado",
        pontosAtributo: 2,
        spExtra: 4,
        descricao: "+1 em dois atributos. +4 SP.",
      },
      19: {
        titulo: "Gravura Suprema",
        descricao:
          "Uma vez por descanso longo, por 0 PM e como ação bônus, ativa todas as suas gravações por 6 turnos. Enquanto durar, suas magias custam metade do PM, Conjuração Veloz vale para qualquer círculo, e você ataca com a arma vinculada com uma ação extra (além da padrão e bônus) 1x por rodada.",
      },
      20: {
        titulo: "Pináculo Arcano (6º Círculo)",
        descricao:
          "Combatente — Aniquilação Arcana (20 PM). Conjurador — Cascata Arcana (20 PM).",
        porCaminho: {
          Combatente:
            "Aniquilação Arcana (6º círculo): 1x por descanso longo, por 20 PM, golpe com a arma vinculada acerta automaticamente causando o dobro do dano da arma + 7d8 do elemento escolhido, e inimigos em até 4 casas sofrem 4d8 (Salva de Destreza reduz à metade).",
          Conjurador:
            "Cascata Arcana (6º círculo): 1x por descanso longo, por 20 PM, conjura na mesma ação até 3 magias gravadas diferentes de até 4º círculo sem gastar PM adicional. Alvos fazem a salva com -4 no atributo.",
        },
      },
    },
  },
  Bardo: {
    nome: "Bardo",
    grupoPadrao: "CONJURADOR",
    niveis: {
      1: {
        titulo: "Presença Artística",
        descricao:
          "Presença Artística (CAR): sempre que o Bardo faz uma performance, criaturas conscientes que o ouvem fazem um teste de Resistência; quem falhar fica distraído e recebe -2 em Percepção para o entorno. Recebe a perícia Voz Poderosa, o truque Zombaria Cruel e mais 1 truque arcano à escolha.",
      },
      2: {
        titulo: "1º Círculo e Sono",
        pontosAtributo: 1,
        descricao:
          "Recebe +1 em um atributo, libera o 1º círculo e recebe a magia Sono.",
      },
      3: {
        titulo: "Música Inspiradora",
        descricao: "Recebe a perícia Música Inspiradora.",
      },
      4: {
        titulo: "Repertório Arcano",
        descricao: "Aprende 1 magia arcana de bardo.",
      },
      5: {
        titulo: "Acordes de Combate",
        pontosAtributo: 1,
        descricao:
          "Recebe +1 em um atributo e aprende 1 truque. Recebe as reações (1x por combate cada): Acorde Veloz (3 PM: alvo recebe +4 no próximo teste de Destreza) e Acorde Poderoso (3 PM: alvo recebe +4 no próximo teste de Resistência ou Força).",
      },
      6: {
        titulo: "Música Perturbadora ou Multiclasse",
        tokenMulticlasse: true,
        descricao:
          "Escolha um: Token de troca de classe OU recebe a perícia Música Perturbadora.",
      },
      7: {
        titulo: "Habilidade Personalizada",
        descricao: "Recebe uma Habilidade personalizada de Bardo.",
      },
      8: {
        titulo: "2º Círculo e Refrão Salvador",
        descricao:
          "Libera o 2º círculo. Refrão Salvador (reação, 3 PM): quando um aliado a até 6 casas que possa ouvi-lo falha em um teste, ele refaz o teste e vale o novo resultado (1x por aliado por combate).",
      },
      9: {
        titulo: "Aprimoramento Artístico",
        pontosAtributo: 1,
        descricao: "Recebe +1 em um atributo. Aprende 1 magia arcana de bardo.",
      },
      10: {
        titulo: "Mestre das Canções",
        descricao:
          "Mestre das Canções (passiva): a Música Inspiradora passa a dar +4 no atributo (em vez de +2) e não exige mais teste de Resistência por turno para ser mantida.",
      },
      11: {
        titulo: "Versatilidade Musical",
        descricao: "Aprende 1 truque e 1 magia arcana de bardo.",
      },
      12: {
        titulo: "Evolução ou Multiclasse",
        tokenMulticlasse: true,
        pontosAtributoSeManter: 1,
        descricao: "Escolha um: Token de troca de classe OU +1 em um atributo.",
      },
      13: {
        titulo: "Segredos Mágicos",
        descricao:
          "Aprende 2 magias de qualquer tipo (arcana, divina ou natureza), de até o 2º círculo.",
      },
      14: {
        titulo: "3º Círculo e Terror",
        descricao: "Libera o 3º círculo. Recebe a magia Terror.",
      },
      15: {
        titulo: "Evolução de Atributo",
        pontosAtributo: 1,
        descricao: "Recebe +1 em um atributo.",
      },
      16: {
        titulo: "Expansão Arcana",
        descricao: "Aprende 1 magia arcana de bardo.",
      },
      17: {
        titulo: "Domínio do Repertório",
        descricao: "Aprende 1 truque e 1 magia arcana de bardo.",
      },
      18: {
        titulo: "Ápice do Aprendizado",
        pontosAtributo: 2,
        spExtra: 4,
        descricao: "Recebe +1 em dois atributos. +4 SP.",
      },
      19: {
        titulo: "Sinfonia Épica",
        descricao:
          "1x por descanso longo, por 0 PM e como ação bônus, inicia uma sinfonia por até 10 turnos. Aliados a até 6 casas recebem +4 em ataque, defesa e salvas; inimigos que a ouvirem recebem -2 em ataque e defesa. O Bardo age normalmente sem precisar manter concentração.",
      },
      20: {
        titulo: "Reescrever o Destino",
        descricao:
          "Por 15 PM e como reação, escolhe se o resultado de qualquer teste (ataque, defesa, salva ou perícia) de uma criatura a até 12 casas que possa ver ou ouvir é sucesso ou falha. Não vale para acertos ou erros críticos. 2x por descanso longo.",
      },
    },
  },
  Arqueiro: {
    nome: "Arqueiro",
    grupoPadrao: "LINHA_DE_FRENTE",
    niveis: {
      1: {
        titulo: "Treinado em Pontaria",
        descricao:
          "Treinado em Pontaria (passiva): ao utilizar armas de longo alcance, não recebe desvantagem em ações de Mira causadas por terreno difícil. Recebe +2 em Mira. (Regra geral: habilidades e flechas de efeito de área não acumulam; lançar uma sobre a outra substitui a anterior.)",
      },
      2: {
        titulo: "Evolução e Habilidade Customizada",
        pontosAtributo: 1,
        descricao:
          "Recebe +1 em um atributo e uma habilidade customizada de Arqueiro.",
      },
      3: {
        titulo: "Disparo Debilitante",
        descricao:
          "Disparo Debilitante (Mira, 2 PM): mira nas partes de locomoção do alvo (pernas, patas, cauda etc.), reduzindo o deslocamento pela metade pelos próximos 2 turnos. Não afeta criaturas de porte grande nem seres inanimados. Ao final do turno, o alvo faz teste de Resistência para sair do efeito.",
      },
      4: {
        titulo: "Habilidade Personalizada",
        descricao: "Recebe uma habilidade de Arqueiro personalizada.",
      },
      5: {
        titulo: "Improvisar",
        pontosAtributo: 1,
        descricao:
          "Recebe +1 em um atributo. Improvisar (Hab, 3 PM): gasta um turno inteiro para improvisar flechas com galhos e pedra ou estabilizar um ferimento com tecidos/panos, curando 1d4 + metade do nível e estancando sangramentos leves (1x por ferimento).",
      },
      6: {
        titulo: "Flecha Estrondante ou Multiclasse",
        tokenMulticlasse: true,
        descricao:
          "Escolha um: Token de troca de classe OU Flecha Estrondante (Mira, 4 PM): ao acertar, gera onda de choque de 6m de raio (4 casas) causando 1d10 + 1d4 de dano concussivo e arremessando criaturas por 4 casas (1d10 de dano de queda). Teste de Resistência reduz o arremesso para 2 casas e evita o dano de queda. Criaturas de porte grande ou superior não são arremessadas, mas sofrem o dano concussivo.",
      },
      7: {
        titulo: "Habilidade Personalizada",
        descricao: "Recebe uma habilidade de Arqueiro personalizada.",
      },
      8: {
        titulo: "Lock'n Load",
        descricao:
          "Lock'n Load (Des, 3 PM): carrega e dispara rapidamente uma flecha usando sua ação bônus. Esse ataque não pode receber bônus de quaisquer fontes (habilidades, magias, itens etc.).",
      },
      9: {
        titulo: "Flecha Eletrizante",
        pontosAtributo: 1,
        descricao:
          "Recebe +1 em um atributo. Flecha Eletrizante (Mag, 5 PM): dispara flecha elétrica que cria área eletrizada de 3 casas de raio por 3 turnos. Criaturas dentro sofrem 2d10 de dano elétrico + 1d10 por turno que permanecerem na área e precisam passar em Resistência para conseguir se locomover.",
      },
      10: {
        titulo: "Especialista em Flechas",
        descricao:
          "Especialista em Flechas (Hab): fabrica flechas especiais fora de combate (carrega quantidade igual ao atributo Habilidade, consumidas no uso; efeitos de área não acumulam). Piche (graxa, óleo de baleia, carvão e resina de cidra): raio de 3 casas vira terreno difícil por 6 turnos. Incendiária (bile de salamandra e óleo de serpente marinha, ou Orbe Incendiária): raio de 3m em chamas por 2 turnos causando 2d6 de fogo/turno. Fumaça (pó de carvão, pó de ferro, enxofre e resina de cidra): cortina de fumaça em raio de 3 casas reduzindo percepção e esquiva pela metade. Outros tipos podem ser negociados com o Mestre.",
      },
      11: {
        titulo: "Habilidade Personalizada",
        descricao: "Recebe uma habilidade de Arqueiro personalizada.",
      },
      12: {
        titulo: "Evolução ou Multiclasse",
        tokenMulticlasse: true,
        pontosAtributoSeManter: 1,
        descricao: "Escolha um: Token de troca de classe OU +1 em um atributo.",
      },
      13: {
        titulo: "Olhar de Caçador",
        descricao:
          "Olhar de Caçador (passiva): ignora cobertura parcial, aumenta alcance de ataque de 15m (10 casas) para 21m (14 casas) e não sofre debuffs de Mira por neblina leve, fumaça ou névoa. Sempre que um alvo entra no campo de visão, identifica de onde veio, para onde vai e sua intenção (atacar, fugir ou perseguir).",
      },
      14: {
        titulo: "Habilidade Personalizada",
        descricao: "Recebe uma habilidade de Arqueiro personalizada.",
      },
      15: {
        titulo: "Tiro Preparado",
        descricao:
          "Tiro Preparado (Mira, 4 PM): gasta um turno principal preparando um disparo preciso que ignora teste de defesa e redução de armadura do alvo. Durante a preparação não pode se mover nem realizar outras ações.",
      },
      16: {
        titulo: "Evolução e Habilidade Customizada",
        pontosAtributo: 1,
        descricao:
          "Recebe +1 em um atributo e uma habilidade customizada de Arqueiro.",
      },
      17: {
        titulo: "Zona de Controle",
        descricao:
          "Zona de Controle (passiva): criaturas que se moverem em até 6m (4 casas) sofrem ataque de oportunidade com -2 na defesa contra esta reação (1x por rodada; segue regras de ataque de ação bônus). Pode deixar até 4 flechas especiais separadas para usar nesta reação.",
      },
      18: {
        titulo: "Maestria e Skill Points",
        spExtra: 4,
        descricao: "Recebe uma habilidade de Arqueiro personalizada e +4 SP.",
      },
      19: {
        titulo: "Disparo Mortal",
        descricao:
          "Disparo Mortal (Mira, 4 PM): disparo de precisão que ignora redução de armadura e resistências a dano. Se o alvo for até porte médio, o projétil o atravessa e acerta outro alvo atrás na mesma linha reta, causando metade do dano sofrido pelo primeiro.",
      },
      20: {
        titulo: "Lenda do Campo de Batalha",
        descricao:
          "Lenda do Campo de Batalha (passiva): dobra o alcance de ataque, o primeiro inimigo que se mover por rodada dentro do alcance provoca ataque de oportunidade, e não sofre mais nenhum debuff de Mira. 1x por combate pode usar Tiro Preparado sem custo.",
      },
    },
  },Xamã: {
    nome: 'Xamã',
    grupoPadrao: 'CONJURADOR',
    niveis: {
      1: {
        titulo: 'Espírito Ancestral',
        descricao:
          'Espírito Ancestral (passiva): escolhe um espírito da natureza (animal, planta ou fenômeno natural) que guia o Xamã e define o tema das magias personalizadas e da Forma Selvagem. Magia é o atributo de conjuração. Conhece 2 truques da lista de natureza e recebe a magia Enredar.',
      },
      2: {
        titulo: 'Alquimista (Tabela de Poções)',
        pontosAtributo: 1,
        descricao:
          'Recebe +1 em um atributo. Alquimista: recebe um kit de poções e, ao fim de cada descanso longo, prepara 3 poções à escolha (5 a partir do nível 8). O kit comporta até 2 conjuntos; usar uma poção gasta ação bônus. Estoque reposto em vilarejo/cidade/reino ou colhendo ingredientes na natureza (teste de Habilidade com -4 em descanso curto/longo; cada sucesso repõe 1 conjunto). Poções (C = maior círculo de magia desbloqueado): Cura (Instantânea: restaura (C+1)d8 PV); Antídoto (Instantânea: remove veneno, doença e sangramento); Vigor (3 turnos: +4 em Força, Destreza ou Resistência, escolhido ao preparar); Pele de Casca (3 turnos: +2 RD físico por círculo desbloqueado); Seiva Mística (Instantânea: restaura 2×(C+1) PM); Pés de Vento (3 turnos: deslocamento dobrado e +4 em Destreza para esquivar); Frasco Corrosivo (Arremesso 6m, Instantânea: (C)d8 de dano ácido em raio de 1 casa; salva de Destreza reduz à metade); Fumaça Soporífera (Arremesso 6m, 2 turnos: raio de 2 casas; salva de Resistência anula; quem falhar dorme por 2 turnos ou até sofrer dano).',
      },
      3: {
        titulo: 'Simpatia Natural',
        descricao:
          'Simpatia Natural (passiva): animais comuns são amistosos e só atacam se provocados, e o Xamã conversa com eles sem gastar PM. Aprende 1 magia.',
      },
      4: {
        titulo: 'Companheiro Animal',
        descricao:
          'Recebe a perícia Familiar (ou +6 SP se já a tiver). Para o Xamã, a criatura precisa ser um animal ou criatura selvagem ligada à natureza.',
      },
      5: {
        titulo: 'Comunhão Natural',
        pontosAtributo: 1,
        descricao:
          'Recebe +1 em um atributo e aprende 1 truque. Comunhão Natural (passiva): em um descanso curto em ambiente natural, recupera o dobro de PM.',
      },
      6: {
        titulo: '2º Círculo ou Multiclasse',
        tokenMulticlasse: true,
        descricao:
          'Escolha um: Token de troca de classe OU libera o 2º círculo e aprende 1 magia de natureza.',
      },
      7: {
        titulo: 'Convocar Fera',
        descricao: 'Recebe a magia Convocar Fera.',
      },
      8: {
        titulo: 'Mestre Alquimista',
        descricao:
          'Mestre Alquimista (passiva): passa a preparar 5 poções por conjunto em vez de 3.',
      },
      9: {
        titulo: 'Aprimoramento Natural',
        pontosAtributo: 1,
        descricao: 'Recebe +1 em um atributo. Aprende 1 magia da natureza.',
      },
      10: {
        titulo: 'Totem Ancestral',
        descricao:
          'Totem Ancestral (2º círculo, 5 PM): finca um totem no chão (raio de 3 casas, 4 turnos). Aliados na área recebem +2 nos atributos de ataque e defesa.',
      },
      11: {
        titulo: '3º Círculo e Forma Selvagem',
        descricao: 'Libera o 3º círculo. Aprende 1 truque. Recebe a magia Forma Selvagem.',
      },
      12: {
        titulo: 'Evolução ou Multiclasse',
        tokenMulticlasse: true,
        pontosAtributoSeManter: 1,
        descricao: 'Escolha um: Token de troca de classe OU +1 em um atributo.',
      },
      13: {
        titulo: 'Elixir',
        descricao:
          'Uma das poções por conjunto pode combinar dois efeitos diferentes. O Elixir só pode combinar efeitos de poções bebíveis (arremessáveis não podem ser misturadas).',
      },
      14: {
        titulo: 'Mestre das Feras',
        descricao:
          'Mestre das Feras (passiva): criaturas convocadas por suas magias recebem +20 PV e +1 dado de dano.',
      },
      15: {
        titulo: 'Evolução de Atributo',
        pontosAtributo: 1,
        descricao: 'Recebe +1 em um atributo.',
      },
      16: {
        titulo: '4º Círculo',
        descricao: 'Libera o 4º círculo. Aprende 1 magia da natureza.',
      },
      17: {
        titulo: 'Expansão Natural',
        descricao: 'Aprende 1 truque e 1 magia da natureza.',
      },
      18: {
        titulo: 'Ápice do Aprendizado',
        pontosAtributo: 2,
        spExtra: 4,
        descricao: 'Recebe +1 em dois atributos. +4 SP.',
      },
      19: {
        titulo: 'Avatar do Espírito Ancestral',
        descricao:
          '1x por descanso longo, por 0 PM e como ação bônus, funde-se ao espírito por até 10 turnos: recebe +40 PV máximos e atuais, +4 em ataque, defesa e salvas, e magias custam metade do PM. No início do seu turno, cada inimigo em até 4 casas sofre 1d8 de dano espiritual; para cada inimigo afetado, redireciona esse dano como cura para si ou um aliado na mesma distância (podendo escolher o mesmo alvo). Ao terminar, perde o excedente de PV.',
      },
      20: {
        titulo: 'Ciclo da Vida (6º Círculo)',
        descricao:
          '1x por descanso longo, por 20 PM, uma vegetação mística floresce em um raio de 6 casas. Aliados na área recuperam metade dos PV máximos, perdem status negativos e quem estiver em Estado Crítico volta à consciência. Inimigos na área ficam presos por 3 turnos, salvo se passarem em uma salva de Destreza.',
      },
    },
  },Clérigo: {
    nome: 'Clérigo',
    grupoPadrao: 'CONJURADOR',
    niveis: {
      1: {
        titulo: 'Fiel',
        descricao:
          'Fiel (passiva): escolhe uma divindade na criação, e a Fé é o seu atributo de conjuração. Conhece 2 truques à sua escolha da lista divina e recebe a magia Bênção.',
      },
      2: {
        titulo: 'Palavra Curadora',
        pontosAtributo: 1,
        descricao: 'Recebe +1 em um atributo. Recebe a magia Palavra Curadora.',
      },
      3: {
        titulo: 'Expansão Divina',
        descricao: 'Aprende 1 magia divina.',
      },
      4: {
        titulo: 'Remover Maldição Menor',
        descricao:
          'Remover Maldição Menor (1º círculo): remove uma maldição simples de uma criatura ou objeto.',
      },
      5: {
        titulo: 'Detectar Maldições',
        pontosAtributo: 1,
        descricao:
          'Recebe +1 em um atributo. Aprende 1 truque e recebe a magia Detectar Maldições: por 3 PM, analisa uma criatura ou objeto e nota se há maldição, sem identificá-la.',
      },
      6: {
        titulo: '2º Círculo ou Multiclasse',
        tokenMulticlasse: true,
        descricao:
          'Escolha um: Token de troca de classe OU libera o 2º círculo e aprende 1 magia divina.',
      },
      7: {
        titulo: 'Cura em Massa',
        descricao: 'Recebe a magia Cura em Massa.',
      },
      8: {
        titulo: 'Fé Restauradora',
        descricao:
          'Fé Restauradora (passiva): suas magias de cura restauram +2 PV por círculo da magia.',
      },
      9: {
        titulo: 'Aprimoramento Divino',
        pontosAtributo: 1,
        descricao: 'Recebe +1 em um atributo. Aprende 1 magia divina.',
      },
      10: {
        titulo: 'Égide da Fé',
        descricao:
          'Égide da Fé (2º círculo, 5 PM): uma camada de luz recai sobre o alvo e absorve 15 de dano não físico, ou 30 se o dano for das trevas ou de maldição.',
      },
      11: {
        titulo: '3º Círculo e Banir o Sobrenatural',
        descricao:
          'Libera o 3º círculo. Aprende 1 truque. Recebe a magia Banir o Sobrenatural, e mortos-vivos e aparições simples são destruídos se falharem na salva.',
      },
      12: {
        titulo: 'Evolução ou Multiclasse',
        tokenMulticlasse: true,
        pontosAtributoSeManter: 1,
        descricao: 'Escolha um: Token de troca de classe OU +1 em um atributo.',
      },
      13: {
        titulo: 'Identificar Maldições',
        descricao:
          'Aprimora Detectar Maldições para Identificar Maldições: por 5 PM, detecta a existência de uma maldição em um ser ou objeto alvo e identifica que tipo de maldição é.',
      },
      14: {
        titulo: 'Ressuscitar',
        descricao:
          'Ressuscitar (15 PM): mesmo sem ter liberado o 4º círculo, traz uma criatura de volta com 10 PV. Ela fica 2 turnos sem combater e perde os status negativos. Não vale em si mesmo e pode falhar diante de maldição, ritual ou item.',
      },
      15: {
        titulo: 'Evolução de Atributo',
        pontosAtributo: 1,
        descricao: 'Recebe +1 em um atributo.',
      },
      16: {
        titulo: '4º Círculo e Ressurreição Aprimorada',
        descricao:
          'Libera o 4º círculo. Aprende 1 magia divina. Ressuscitar passa a custar 11 PM.',
      },
      17: {
        titulo: 'Domínio Sagrado',
        descricao: 'Aprende 1 truque e 1 magia divina.',
      },
      18: {
        titulo: 'Ápice do Aprendizado',
        pontosAtributo: 2,
        spExtra: 4,
        descricao: 'Recebe +1 em dois atributos. +4 SP.',
      },
      19: {
        titulo: 'Anjo da Guarda',
        descricao:
          'Anjo da Guarda (0 PM): quando o personagem entra em Estado Crítico, uma entidade de sua divindade aparece, cura o personagem em metade da vida, remove quaisquer status negativos, cura seus aliados em 15 PV e luta ao lado do personagem até o final daquele combate. Ativa somente uma vez por campanha.',
      },
      20: {
        titulo: 'Chama Divina Superior (6º Círculo)',
        descricao:
          'Por 20 PM, uma chama sagrada explode em um raio de 4 casas e causa 8d8+10 de dano radiante. Criaturas das trevas sofrem o dano completo e as demais sofrem metade. Salva de Destreza reduz pela metade.',
      },
    },
  },Mago: {
    nome: 'Mago',
    grupoPadrao: 'CONJURADOR',
    caminhos: [
      { id: 'Fogo', label: 'Escola de Fogo', grupo: 'CONJURADOR' },
      { id: 'Água', label: 'Escola de Água', grupo: 'CONJURADOR' },
      { id: 'Gelo', label: 'Escola de Gelo', grupo: 'CONJURADOR' },
      { id: 'Elétrico', label: 'Escola Elétrica', grupo: 'CONJURADOR' },
      { id: 'Energia', label: 'Escola de Energia', grupo: 'CONJURADOR' },
      { id: 'Terra', label: 'Escola de Terra', grupo: 'CONJURADOR' },
    ],
    niveis: {
      1: {
        titulo: 'Escola de Magia',
        descricao:
          'Escola de Magia (passiva): escolhe um elemento (Fogo, Água, Gelo, Elétrico, Energia ou Terra). As magias de dano de alvo único do elemento escolhido recebem +2 por círculo da magia na rolagem de dano. Recebe a magia Raio Arcano e mais 2 truques arcanos à sua escolha.',
      },
      2: {
        titulo: 'Estudo Arcano',
        pontosAtributo: 1,
        descricao: 'Recebe +1 em um atributo e aprende 1 magia.',
      },
      3: {
        titulo: 'Armadura Arcana',
        descricao:
          'Armadura Arcana (reação): pode ser usada 1 vez por combate, ganhando +1 uso ao liberar o 3º e o 5º círculo (2 usos no nível 9 e 3 no nível 17).',
      },
      4: {
        titulo: 'Expansão do Grimório',
        descricao: 'Aprende 1 magia.',
      },
      5: {
        titulo: '2º Círculo e Focalizar',
        pontosAtributo: 1,
        descricao:
          'Recebe +1 em um atributo. Libera o 2º círculo. Aprende 1 truque e a magia Focalizar: gastando um turno inteiro, sua próxima magia não custa PM (1x por combate).',
      },
      6: {
        titulo: 'Nova Magia ou Multiclasse',
        tokenMulticlasse: true,
        descricao: 'Escolha um: Token de troca de classe OU aprende 1 magia.',
      },
      7: {
        titulo: 'Conjurador Especialista',
        descricao:
          'Conjurador Especialista (passiva): as magias do seu elemento causam +1 dado de dano.',
      },
      8: {
        titulo: 'Aprofundamento Arcano',
        descricao: 'Aprende 1 magia.',
      },
      9: {
        titulo: '3º Círculo',
        pontosAtributo: 1,
        descricao: 'Recebe +1 em um atributo. Libera o 3º círculo. Aprende 1 magia.',
      },
      10: {
        titulo: 'Lâmina Mágica',
        descricao:
          'Lâmina Mágica (3º círculo): cria uma lâmina de energia (arma média) que causa 3d6 do elemento da Escola e dura 4 turnos.',
      },
      11: {
        titulo: 'Versatilidade Arcana',
        descricao: 'Aprende 1 truque e 1 magia.',
      },
      12: {
        titulo: 'Passo Místico ou Multiclasse',
        tokenMulticlasse: true,
        descricao:
          'Escolha um: Token de troca de classe OU recebe a magia Passo Místico e pode conjurá-la 2 vezes por descanso longo sem gastar PM.',
      },
      13: {
        titulo: '4º Círculo',
        descricao: 'Libera o 4º círculo. Aprende 1 magia.',
      },
      14: {
        titulo: 'Evolução de Atributo',
        pontosAtributo: 1,
        descricao: 'Recebe +1 em um atributo.',
      },
      15: {
        titulo: 'Mestre Conjurador e Detectar Magias',
        descricao:
          'Mestre Conjurador (passiva): alvos que fazem salva contra suas magias recebem penalidade de -4 no atributo da salva. Detectar Magias: recebe a perícia (ou +3 SP se já a tiver).',
      },
      16: {
        titulo: 'Grimório Ambulante',
        descricao:
          'Grimório Ambulante (INT, 10 PM): aprende uma magia de um pergaminho (até o círculo que já liberou), 1x por descanso longo. O pergaminho é consumido mesmo se falhar, e magias fora da Escola têm -4 no atributo no teste.',
      },
      17: {
        titulo: '5º Círculo',
        descricao: 'Libera o 5º círculo. Aprende 1 truque e 1 magia.',
      },
      18: {
        titulo: 'Ápice do Aprendizado',
        pontosAtributo: 2,
        spExtra: 4,
        descricao: 'Recebe +1 em dois atributos. +4 SP.',
      },
      19: {
        titulo: 'Magia Superior e Conjurador Supremo',
        descricao:
          'Magia Superior: cria uma magia de 6º círculo com o Mestre. Conjurador Supremo (passiva): magias de área ganham +50% de raio (ex: raio de 4 casas vira 6).',
      },
      20: {
        titulo: 'Segunda Magia Superior',
        descricao: 'Cria uma segunda Magia Superior (6º círculo) com o Mestre.',
      },
    },
  },Defensor: {
    nome: 'Defensor',
    grupoPadrao: 'LINHA_DE_FRENTE',
    niveis: {
      1: {
        titulo: 'Resiliente',
        descricao:
          'Resiliente (passiva): recebe +2 em Resistência em todos os testes, exceto nos de bloqueio.',
      },
      2: {
        titulo: 'Evolução e Habilidade Personalizada',
        pontosAtributo: 1,
        descricao: 'Recebe +1 em um atributo e uma habilidade personalizada de Defensor.',
      },
      3: {
        titulo: 'Aprimorar Constituição e Protetor',
        descricao:
          'Aprimorar Constituição: recebe +2 em Vitalidade. Protetor (Res, 3 PM): caso um personagem a até 1 casa de distância (1,5m) falhe em um teste de defesa, você pode absorver metade do dano para si.',
      },
      4: {
        titulo: 'Habilidade Personalizada',
        descricao: 'Recebe uma habilidade personalizada de Defensor.',
      },
      5: {
        titulo: 'Salto Devastador',
        pontosAtributo: 1,
        descricao:
          'Recebe +1 em um atributo. Recebe a perícia Salto Devastador e substitui o atributo da perícia para Força.',
      },
      6: {
        titulo: 'Habilidade Personalizada ou Multiclasse',
        tokenMulticlasse: true,
        descricao:
          'Escolha um: Token de troca de classe OU recebe uma habilidade personalizada de Defensor (somente se não trocou de classe).',
      },
      7: {
        titulo: 'Escudo de Energia',
        descricao:
          'Escudo de Energia (Mag, 4 PM): cria um escudo circular de energia em um local a até 9m (6 casas) que absorve até 20 de dano mágico ou físico. Pode ser usado 1x por combate; pode ser usado como reação adicionando um teste de Percepção.',
      },
      8: {
        titulo: 'Interceptar',
        descricao:
          'Interceptar (For, 3 PM, 1x por rodada): sempre que uma criatura passar a até 3m (2 casas) para atacar outro personagem, pode desferir um golpe de escudo atordoante. A criatura faz teste de Resistência; se falhar, fica atordoada e perde o turno. Não causa dano e não pode ser usada na mesma criatura consecutivamente.',
      },
      9: {
        titulo: 'Evolução e Habilidade Personalizada',
        pontosAtributo: 1,
        descricao: 'Recebe +1 em um atributo e uma habilidade personalizada de Defensor.',
      },
      10: {
        titulo: 'Saco de Pancada',
        descricao:
          'Saco de Pancada (4 PM): provoca todas as criaturas inimigas (CD Resistência). As que falharem preferem atacar o Defensor sempre que puderem alcançá-lo (1x por combate por criatura). Aliados que atacarem uma criatura provocada recebem +2 no atributo de ataque contra ela; ao receber dano, a criatura perde o status de provocada.',
      },
      11: {
        titulo: 'Pele de Pedra',
        descricao:
          'Pele de Pedra (Res, reação, 5 PM): sempre que for receber dano massivo (dano que tire metade ou mais da vida atual), reduz esse valor pela metade.',
      },
      12: {
        titulo: 'Evolução ou Multiclasse',
        tokenMulticlasse: true,
        pontosAtributoSeManter: 1,
        descricao:
          'Escolha um: Token de troca de classe OU +1 em um atributo (somente se não trocou de classe).',
      },
      13: {
        titulo: 'Treinamento em Defesa',
        descricao:
          'Recebe a perícia Treinamento em Defesa e pode escolher outro personagem para recebê-la também. Para ativar esta perícia, apenas o seu personagem precisa passar no teste de Resistência.',
      },
      14: {
        titulo: 'Habilidade Personalizada',
        descricao: 'Recebe uma habilidade personalizada de Defensor.',
      },
      15: {
        titulo: 'Evolução de Atributo',
        pontosAtributo: 1,
        descricao: 'Recebe +1 em um atributo.',
      },
      16: {
        titulo: 'Habilidade Personalizada',
        descricao: 'Recebe uma habilidade personalizada de Defensor.',
      },
      17: {
        titulo: 'Habilidade Personalizada',
        descricao: 'Recebe uma habilidade personalizada de Defensor.',
      },
      18: {
        titulo: 'Ápice do Aprendizado',
        pontosAtributo: 2,
        spExtra: 4,
        descricao: 'Recebe +1 em dois atributos e +4 SP.',
      },
      19: {
        titulo: 'Curar pelas Mãos e Masoquista',
        descricao:
          'Recebe a perícia Curar pelas Mãos. Masoquista (reação, 5 PM, 1x por rodada): após receber dano, joga cara ou coroa 2 vezes; se tirar coroa 2 vezes, anula completamente a última instância de dano recebida; caso contrário, reduz esse dano pela metade.',
      },
      20: {
        titulo: 'Presença Absoluta',
        descricao:
          'Presença Absoluta: sempre que uma criatura consciente for atacar o Defensor pela primeira vez, deve passar em Resistência -2 ou ficará imóvel por 1 turno. Recebe novamente Aprimorar Constituição (+2 em Vitalidade) e uma Habilidade Superior de Defensor personalizada.',
      },
    },
  },Assassino: {
    nome: 'Assassino',
    grupoPadrao: 'LINHA_DE_FRENTE',
    niveis: {
      1: {
        titulo: 'Combatente Oportunista',
        descricao:
          'Combatente Oportunista (passiva): sempre que atacar uma criatura sem ser notado, recebe um dado de Vantagem (role 2 dados e fique com o resultado menor).',
      },
      2: {
        titulo: 'Evolução e Habilidade Personalizada',
        pontosAtributo: 1,
        descricao: 'Recebe +1 em um atributo e uma habilidade de Assassino personalizada.',
      },
      3: {
        titulo: 'Analisar Padrões',
        descricao:
          'Analisar Padrões (Per, 4 PM, 1x por combate): analisa uma criatura alvo que esteja combatendo o personagem; após 3 turnos, aprende seus padrões de luta básicos e recebe +2 nos atributos de ataque e defesa contra aquela criatura.',
      },
      4: {
        titulo: 'Habilidade Personalizada',
        descricao: 'Recebe uma habilidade de Assassino personalizada.',
      },
      5: {
        titulo: 'Abrir Ferimento',
        pontosAtributo: 1,
        descricao:
          'Recebe +1 em um atributo. Abrir Ferimento (Des, 3 PM): tenta acertar o próximo golpe em um ferimento já causado pelo personagem na mesma luta; ao acertar, causa +1d10 de dano e deixa o alvo sangrando (5 de dano por turno) por 4 turnos ou até se recuperar do ferimento.',
      },
      6: {
        titulo: 'Habilidade Personalizada ou Multiclasse',
        tokenMulticlasse: true,
        descricao:
          'Escolha um: Token de troca de classe OU recebe uma habilidade de Assassino personalizada.',
      },
      7: {
        titulo: 'Lâmina Amaldiçoada',
        descricao:
          'Lâmina Amaldiçoada (12 PM, 1x por arma): adiciona uma maldição à arma. A criatura ferida por ela recebe apenas metade de qualquer cura (arredondada para baixo) até o fim do combate ou até a maldição ser removida do ferimento.',
      },
      8: {
        titulo: 'Silêncio',
        descricao:
          'Silêncio (Mag, 5 PM): cria uma barreira de isolamento acústico de 6 metros de diâmetro (ou em uma área fechada pequena) por uma cena curta (ou 4 turnos). A área impede o som de passar através dela.',
      },
      9: {
        titulo: 'Evolução e Habilidade Personalizada',
        pontosAtributo: 1,
        descricao: 'Recebe +1 em um atributo e uma habilidade de Assassino personalizada.',
      },
      10: {
        titulo: 'Transfigurar Aparência',
        descricao:
          'Transfigurar Aparência (Mag, 5 PM): muda a aparência do personagem (apenas roupas e rosto), sem conceder bônus da roupa ilusória (como armadura pesada). Só pode criar ilusões de rostos e roupas que já viu.',
      },
      11: {
        titulo: 'Golpe Extra',
        descricao:
          'Golpe Extra (3 PM, ação bônus, 1x por turno): desfere um golpe extra com o dano base da arma (dados, bônus de categoria e dano do material). Esse golpe não recebe nenhum outro bônus de dado ou dano (perícia, magias, habilidades, itens etc.).',
      },
      12: {
        titulo: 'Evolução ou Multiclasse',
        tokenMulticlasse: true,
        pontosAtributoSeManter: 1,
        descricao: 'Escolha um: Token de troca de classe OU +1 em um atributo.',
      },
      13: {
        titulo: 'Aprimorar Combatente Oportunista',
        descricao:
          'Aprimorar Combatente Oportunista (passiva): sempre que atacar um personagem distraído, além do dado de vantagem, seu dado de crítico recebe +1.',
      },
      14: {
        titulo: 'Habilidade Personalizada',
        descricao: 'Recebe uma habilidade de Assassino personalizada.',
      },
      15: {
        titulo: 'Enevoar',
        pontosAtributo: 1,
        descricao:
          'Recebe +1 em um atributo. Enevoar (Mag): cria uma neblina/névoa em área circular de 15 metros (10 casas) por 10 turnos. Todos os alvos dentro dela sofrem -2 nos atributos de ataque para ataques à distância (mais de 3 casas).',
      },
      16: {
        titulo: 'Habilidade Personalizada',
        descricao: 'Recebe uma habilidade de Assassino personalizada.',
      },
      17: {
        titulo: 'Habilidade Personalizada',
        descricao: 'Recebe uma habilidade de Assassino personalizada.',
      },
      18: {
        titulo: 'Ápice do Aprendizado',
        pontosAtributo: 2,
        spExtra: 4,
        descricao: 'Recebe +1 em dois atributos e +4 SP.',
      },
      19: {
        titulo: 'Crítico e Letal',
        descricao:
          'Crítico e Letal (passiva): sempre que conseguir um acerto crítico no dado, dobra novamente todos os dados de dano daquele ataque.',
      },
      20: {
        titulo: 'Mestre Assassino',
        descricao:
          'Recebe uma Habilidade Superior de Assassino personalizada e a perícia Dupla Esquiva (caso já possua, recebe os SPs equivalentes dessa perícia).',
      },
    },
  },Ladino: {
    nome: 'Ladino',
    grupoPadrao: 'LINHA_DE_FRENTE',
    niveis: {
      1: {
        titulo: 'Passo Leve',
        descricao:
          'Passo Leve (passiva): o personagem é mais sorrateiro que os outros; criaturas que fizerem teste de Percepção contra sua furtividade recebem penalidade de -1 nos testes.',
      },
      2: {
        titulo: 'Evolução e Habilidade Personalizada',
        pontosAtributo: 1,
        descricao: 'Recebe +1 em um atributo e uma habilidade personalizada de Ladino.',
      },
      3: {
        titulo: 'Invisibilidade Menor',
        descricao:
          'Invisibilidade Menor (Mag, 3 PM): fica completamente invisível por um curto tempo (2 turnos). Interagir com coisas externas revela a invisibilidade.',
      },
      4: {
        titulo: 'Habilidade Personalizada',
        descricao: 'Recebe uma habilidade personalizada de Ladino.',
      },
      5: {
        titulo: 'Turvar',
        pontosAtributo: 1,
        descricao:
          'Recebe +1 em um atributo. Turvar (Mag, 5 PM): cria uma imagem turva em si mesmo por 3 turnos, reduzindo a precisão de ataque contra o personagem; atacantes recebem -1 nos dados de ataque.',
      },
      6: {
        titulo: 'Habilidade Personalizada ou Multiclasse',
        tokenMulticlasse: true,
        descricao:
          'Escolha um: Token de troca de classe OU recebe uma habilidade personalizada de Ladino.',
      },
      7: {
        titulo: 'Enfeitiçar Pessoa',
        descricao:
          'Enfeitiçar Pessoa (Mag, 4 PM): enfeitiça uma criatura consciente alvo (CD Resistência). A criatura enfeitiçada age de forma positiva para o personagem por 10 minutos ou um combate; quando o efeito passar, o alvo pode notar a influência (CD Percepção).',
      },
      8: {
        titulo: 'Liberar Tranca',
        descricao:
          'Liberar Tranca (Mag, 5 PM): destranca fechaduras, cadeados e selos mágicos (a critério do Mestre) de até categoria média (trancas de metal comum como aço e ferro, além de trancas de madeira).',
      },
      9: {
        titulo: 'Evolução e Habilidade Personalizada',
        pontosAtributo: 1,
        descricao: 'Recebe +1 em um atributo e uma habilidade personalizada de Ladino.',
      },
      10: {
        titulo: 'Atormentador',
        descricao:
          'Atormentador (Mag, 5 PM): amaldiçoa uma criatura alvo (teste de Resistência). Se falhar, ela tem visões dos seus piores medos e fica atordoada. No início de cada turno dela, repete o teste de Resistência para encerrar o efeito (dura no máximo 3 turnos, ou uma cena em narrativa). Depois disso, fica atormentada até o fim do combate (-1 no limiar de todos os testes).',
      },
      11: {
        titulo: 'Golpe Ilusório',
        descricao:
          'Golpe Ilusório (passiva): seus ataques têm propriedades psíquicas e fazem o alvo acreditar que o ferimento foi muito pior do que realmente foi, adicionando +1d10 no dano dos seus golpes armados.',
      },
      12: {
        titulo: 'Evolução ou Multiclasse',
        tokenMulticlasse: true,
        pontosAtributoSeManter: 1,
        descricao: 'Escolha um: Token de troca de classe OU +1 em um atributo.',
      },
      13: {
        titulo: 'Invisibilidade Total',
        descricao:
          'Aprimora Invisibilidade Menor para Invisibilidade Total (Mag, 3 PM): fica completamente invisível por 5 turnos. Interagir com objetos inanimados pequenos faz eles sumirem junto; interagir com uma criatura concede a ela um teste de Percepção para notá-lo.',
      },
      14: {
        titulo: 'Habilidade Personalizada',
        descricao: 'Recebe uma habilidade personalizada de Ladino.',
      },
      15: {
        titulo: 'Evolução de Atributo',
        pontosAtributo: 1,
        descricao: 'Recebe +1 em um atributo.',
      },
      16: {
        titulo: 'Habilidade Personalizada',
        descricao: 'Recebe uma habilidade personalizada de Ladino.',
      },
      17: {
        titulo: 'Habilidade Personalizada',
        descricao: 'Recebe uma habilidade personalizada de Ladino.',
      },
      18: {
        titulo: 'Ápice do Aprendizado',
        pontosAtributo: 2,
        spExtra: 4,
        descricao: 'Recebe +1 em dois atributos e +4 SP.',
      },
      19: {
        titulo: 'Invisibilidade Superior e Liberar Tranca Arcana',
        descricao:
          'Invisibilidade Superior (Mag, 5 PM): fica invisível por uma cena (meia hora ou 10 turnos); tocar em um aliado o deixa invisível junto, e interagir discretamente com criaturas não faz elas notarem (salvo ações chamativas). Liberar Tranca Arcana (7 PM): libera trancas superiores (metais de alto nível), trancas arcanas de alto nível e selos sagrados.',
      },
      20: {
        titulo: 'Criar Ilusões e Habilidade Superior',
        descricao:
          'Recebe uma Habilidade Superior personalizada de Ladino. Criar Ilusões (Mag, 7 PM): cria a ilusão de um objeto ou estrutura simples (portas, parede, móvel etc.) que dura uma cena. É apenas aparência (não copia efeitos/status), é apalpável, mas se desfaz com um golpe comum.',
      },
    },
  },
  Guerreiro: {
    nome: 'Guerreiro',
    grupoPadrao: 'LINHA_DE_FRENTE',
    niveis: {
      1: {
        titulo: 'Sobrevida',
        descricao:
          'Sobrevida (Res): cura 1d6 + nível do personagem em PV. Pode ser ativado apenas uma vez por combate.',
      },
      2: {
        titulo: 'Evolução e Habilidade Personalizada',
        pontosAtributo: 1,
        descricao: 'Recebe +1 em um atributo e uma habilidade de Guerreiro personalizada.',
      },
      3: {
        titulo: 'Intimidar',
        descricao:
          'Intimidar (For, 3 PM): intimida uma criatura alvo (salva de Resistência -1). A criatura intimidada recebe -1 nos dados de ataque e defesa contra você.',
      },
      4: {
        titulo: 'Habilidade Personalizada',
        descricao: 'Recebe uma habilidade de Guerreiro personalizada.',
      },
      5: {
        titulo: 'Motivar',
        pontosAtributo: 1,
        descricao:
          'Recebe +1 em um atributo. Motivar (Car): inspira um aliado, que recebe 10 pontos de vida temporários até o fim do combate.',
      },
      6: {
        titulo: 'Habilidade Personalizada ou Multiclasse',
        tokenMulticlasse: true,
        descricao:
          'Escolha um: Token de troca de classe OU recebe uma habilidade de Guerreiro personalizada (somente se não trocou de classe nesse nível).',
      },
      7: {
        titulo: 'Surto de Ação',
        descricao:
          'Surto de Ação (4 PM): o personagem recebe uma ação completa extra no seu turno. Só pode ser ativada uma vez por combate.',
      },
      8: {
        titulo: 'Estocada Violenta',
        descricao:
          'Estocada Violenta (For/Des, 4 PM): avança em linha reta de até 6m e colide com a primeira entidade na trajetória, causando o dano padrão da arma + 1d10.',
      },
      9: {
        titulo: 'Evolução e Habilidade Personalizada',
        pontosAtributo: 1,
        descricao: 'Recebe +1 em um atributo e uma habilidade de Guerreiro personalizada.',
      },
      10: {
        titulo: 'Imbuir Arma',
        descricao:
          'Imbuir Arma: escolhe um elemento entre fogo, energia, sagrado, trevas, gelo e elétrico. 1x por combate, imbui a arma por 3 turnos com esse elemento causando +1d20 de dano.',
      },
      11: {
        titulo: 'Golpe Extra',
        descricao:
          'Golpe Extra (3 PM, ação bônus, 1x por turno): desfere um golpe extra com o dano base da arma (dados, bônus de categoria e dano do material). Não recebe nenhum outro bônus de dado ou dano (perícia, magias, habilidades, itens etc.).',
      },
      12: {
        titulo: 'Evolução ou Multiclasse',
        tokenMulticlasse: true,
        pontosAtributoSeManter: 1,
        descricao:
          'Escolha um: Token de troca de classe OU +1 em um atributo (somente se não trocou de classe nesse nível).',
      },
      13: {
        titulo: 'Ataque com Maestria',
        descricao:
          'Ataque com Maestria (5 PM, 1x por combate): o próximo ataque dispensa o teste de ataque e é considerado acerto crítico. O alvo ainda faz o teste de defesa normalmente.',
      },
      14: {
        titulo: 'Habilidade Personalizada',
        descricao: 'Recebe uma habilidade de Guerreiro personalizada.',
      },
      15: {
        titulo: 'Evolução de Atributo',
        pontosAtributo: 1,
        descricao: 'Recebe +1 em um atributo.',
      },
      16: {
        titulo: 'Habilidade Personalizada',
        descricao: 'Recebe uma habilidade de Guerreiro personalizada.',
      },
      17: {
        titulo: 'Habilidade Personalizada',
        descricao: 'Recebe uma habilidade de Guerreiro personalizada.',
      },
      18: {
        titulo: 'Ápice do Aprendizado',
        pontosAtributo: 2,
        spExtra: 4,
        descricao: 'Recebe +1 em dois atributos e +4 SP.',
      },
      19: {
        titulo: 'Mestre das Armas e Golpe Devastador',
        descricao:
          'Recebe a perícia Mestre das Armas. Golpe Devastador: seu dado de crítico aumenta em +1. Se em um só ataque causar dano maior que metade da vida total do alvo, ele é executado (chefes, a critério do Mestre, têm direito a teste de Resistência para evitar). Todas as criaturas inimigas ficam intimidadas por 4 turnos (-1 nos atributos de ataque e defesa).',
      },
      20: {
        titulo: 'Resiliente e Habilidade Superior',
        descricao:
          'Recebe uma Habilidade Superior de Guerreiro personalizada. Resiliente (Res, 6 PM): o personagem se torna inderrubável por 4 turnos (não pode ficar com menos de 1 HP).',
      },
    },
  },
};

export const LISTA_TODAS_CLASSES = [
  "Guerreiro",
  "Defensor",
  "Ladino",
  "Assassino",
  "Clérigo",
  "Arqueiro",
  "Mago",
  "Feiticeiro",
  "Bardo",
  "Xamã",
];

// Calcula se o personagem ganha +1 Vitalidade ou +1 Mana ao subir para o proximoNivel
export function calcularGanhoVitalidadeMana(
  classeNome,
  subclasse,
  proximoNivel,
) {
  const dados = DADOS_CLASSES[classeNome];
  let grupo = dados?.grupoPadrao;

  if (dados?.caminhos && subclasse) {
    const caminhoEncontrado = dados.caminhos.find((c) => c.id === subclasse);
    if (caminhoEncontrado) grupo = caminhoEncontrado.grupo;
  }

  if (!grupo) {
    const linhaDeFrente = [
      "Guerreiro",
      "Guerreiro",
      "Defensor",
      "Arqueiro",
      "Assassino",
      "Ladino",
    ];
    grupo = linhaDeFrente.includes(classeNome)
      ? "LINHA_DE_FRENTE"
      : "CONJURADOR";
  }

  if (grupo === "LINHA_DE_FRENTE") return "vitalidade";
  // Conjuradores: +1 Vitalidade nos níveis pares e +1 Mana nos níveis ímpares
  return proximoNivel % 2 === 0 ? "vitalidade" : "mana";
}
