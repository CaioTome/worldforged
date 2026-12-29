import { ISGAsset } from 'src/components/models';
import { mdToHtml } from 'src/lib/util';

interface IExtraAssetSeed {
  dfId: string;
  assetTypeId: string;
  sourceTitle: 'Legacy Iron' | 'Ativos do Gatito';
  type: 'Companion' | 'Path' | 'Deed';
  title: string;
  originalTitle: string;
  rawSubtitle?: string;
  inputLabel?: string;
  additionalInputLabels?: string[];
  trackLabel?: string;
  track?: { max: number; min: number; value: number };
  items: Array<{
    name?: string;
    marked: boolean;
    rawText: string;
  }>;
}

const EXTRA_ASSET_SEEDS: IExtraAssetSeed[] = [
  {
    "dfId": "LegacyIron/Assets/Companion/GIANT_SPIDER",
    "assetTypeId": "Starforged/Assets/Companion",
    "sourceTitle": "Legacy Iron",
    "type": "Companion",
    "title": "Aranha Gigante (Giant Spider)",
    "originalTitle": "Giant Spider",
    "inputLabel": "Nome",
    "trackLabel": "Saúde",
    "track": {
      "max": 4,
      "min": 0,
      "value": 4
    },
    "items": [
      {
        "marked": true,
        "rawText": "Sua aranha gigante é uma criatura de métodos sutis. Quando **Entrar na Luta** ou **Ganhar Terreno** ordenando que ela arme uma armadilha ou enrede um alvo, some **+1**. Em um **sucesso forte**, marque progresso."
      },
      {
        "marked": false,
        "rawText": "Quando **Garantir uma Vantagem** enviando sua discreta aranha gigante para explorar adiante dentro de um local, role **+saúde dela** e receba **+1 de momentum** em um sucesso."
      },
      {
        "marked": false,
        "rawText": "Quando **Enfrentar o Perigo** enviando sua aranha gigante de olhar penetrante para estudar alguém, role **+saúde dela**. Em um sucesso, ela retorna revelando os medos mais profundos do alvo refletidos em seus olhos vítreos; receba **+1 de momentum**. Se usar isso para **Reunir Informações**, rerrole quaisquer dados."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Companion/HAWK",
    "assetTypeId": "Starforged/Assets/Companion",
    "sourceTitle": "Legacy Iron",
    "type": "Companion",
    "title": "Falcão (Hawk)",
    "originalTitle": "Hawk",
    "inputLabel": "Nome",
    "trackLabel": "Saúde",
    "track": {
      "max": 3,
      "min": 0,
      "value": 3
    },
    "items": [
      {
        "marked": true,
        "rawText": "Quando **Empreender uma Expedição** ou **Traçar um Curso** em terreno aberto seguindo seu falcão de visão aguçada, ou quando **Reabastecer** caçando animais pequenos com a ajuda dele, some **+1**."
      },
      {
        "marked": false,
        "rawText": "Quando **Garantir uma Vantagem** ou **Ganhar Terreno** usando seu falcão feroz para importunar ou distrair inimigos, role **+saúde dele** e receba **+1 de momentum** em um sucesso enquanto ele força seus oponentes ao erro."
      },
      {
        "marked": false,
        "rawText": "O falcão emite um grito de alerta quando o perigo está próximo. Quando **Enfrentar o Perigo** para detectar uma ameaça ou **Entrar na Luta** contra uma emboscada, some **+1** e receba **+1 de momentum** em um sucesso."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Companion/HORSE",
    "assetTypeId": "Starforged/Assets/Companion",
    "sourceTitle": "Legacy Iron",
    "type": "Companion",
    "title": "Cavalo (Horse)",
    "originalTitle": "Horse",
    "inputLabel": "Nome",
    "trackLabel": "Saúde",
    "track": {
      "max": 5,
      "min": 0,
      "value": 5
    },
    "items": [
      {
        "marked": true,
        "rawText": "Quando **Enfrentar o Perigo** ou **Reagir Sob Fogo** usando a velocidade e a graça do seu cavalo enquanto cavalgam como um só, role **+saúde dele**. Quando **Empreender uma Expedição** ou **Traçar um Curso** cavalgando em ritmo veloz e incansável, some **+1**."
      },
      {
        "marked": false,
        "rawText": "Quando **Entrar na Luta** ou **Ganhar Terreno** investindo montado em seu cavalo destemido, role **+saúde dele** e receba **+1 de momentum** em um sucesso."
      },
      {
        "marked": false,
        "rawText": "Quando **Atacar** ou **Revidar** a curta distância enquanto montado em seu poderoso cavalo, some **+1** e marque progresso em um sucesso."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Companion/HOUND",
    "assetTypeId": "Starforged/Assets/Companion",
    "sourceTitle": "Legacy Iron",
    "type": "Companion",
    "title": "Cão de Caça (Hound)",
    "originalTitle": "Hound",
    "inputLabel": "Nome",
    "trackLabel": "Saúde",
    "track": {
      "max": 3,
      "min": 0,
      "value": 3
    },
    "items": [
      {
        "marked": true,
        "rawText": "Seu cão é um companheiro leal. Quando **Suportar Estresse** na companhia dele ou **Recobrar o Ânimo** com ele ao seu lado, role **+saúde dele**."
      },
      {
        "marked": false,
        "rawText": "Quando **Atacar** ou **Revidar** ao lado do seu cão feroz e obtiver um sucesso, marque progresso. Em um **sucesso forte com resultado duplo**, ele permanece resoluto ao seu lado; receba **+momentum igual à saúde dele**."
      },
      {
        "marked": false,
        "rawText": "Quando **Garantir uma Vantagem** ou **Reunir Informações** usando os sentidos aguçados do seu cão para rastrear uma presa ou investigar uma cena, role **+saúde dele** e receba **+1 de momentum** em um sucesso."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Companion/KIN_BLADE",
    "assetTypeId": "Starforged/Assets/Companion",
    "sourceTitle": "Legacy Iron",
    "type": "Companion",
    "title": "Lâmina Vinculada (Kin Blade)",
    "originalTitle": "Kin Blade",
    "rawSubtitle": "Natureza: [ ] IA / [ ] Espírito *(não usa medidor de saúde)*",
    "inputLabel": "Nome",
    "items": [
      {
        "marked": true,
        "rawText": "Trata-se de uma arma senciente imbuída com uma **IA** ou um **Espírito** (marque qual). Quando **Entrar na Luta** empunhando-a, some **+1** e receba **+2 de momentum** em um sucesso."
      },
      {
        "marked": false,
        "rawText": "Quando **Reunir Informações** ouvindo sua lâmina vinculada:\n  * **IA:** Some **+1** e receba **+2 de momentum** em um sucesso.\n  * **Espírito:** Rerrole um dado, mas faça **Suportar Estresse (-1)**."
      },
      {
        "marked": false,
        "rawText": "Quando **Atacar** ou **Revidar** com sua lâmina vinculada:\n  * **IA:** Some **+1** e receba **+1 de momentum** em um sucesso.\n  * **Espírito:** Marque progresso em um sucesso, mas faça **Suportar Estresse (-1)**."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Companion/LION",
    "assetTypeId": "Starforged/Assets/Companion",
    "sourceTitle": "Legacy Iron",
    "type": "Companion",
    "title": "Leão (Lion)",
    "originalTitle": "Lion",
    "inputLabel": "Nome",
    "trackLabel": "Saúde",
    "track": {
      "max": 4,
      "min": 0,
      "value": 4
    },
    "items": [
      {
        "marked": true,
        "rawText": "Seu leão é um predador ávido por abater sua presa. Quando **Entrar na Luta** ou **Atacar** enviando seu leão ao ataque, ou **Compelir** usando-o para intimidar seus inimigos, some **+2**."
      },
      {
        "marked": false,
        "rawText": "Quando **Reabastecer** enviando seu leão implacável para abater caça grande, role **+saúde do leão**. Em um sucesso, dê **+1 de saúde** ao leão. Em um **sucesso forte**, receba também **+1 de suprimentos** ou **+1 de momentum**."
      },
      {
        "marked": false,
        "rawText": "Quando você ou um aliado fizer um **movimento de recuperação** na companhia do seu leão protetor, ele permanece alerta contra perigos; some **+1**."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Companion/MAMMOTH",
    "assetTypeId": "Starforged/Assets/Companion",
    "sourceTitle": "Legacy Iron",
    "type": "Companion",
    "title": "Mamute (Mammoth)",
    "originalTitle": "Mammoth",
    "inputLabel": "Nome",
    "trackLabel": "Saúde",
    "track": {
      "max": 5,
      "min": 0,
      "value": 5
    },
    "items": [
      {
        "marked": true,
        "rawText": "Quando **Empreender uma Expedição** ou **Traçar um Curso** com seu mamute imponente, o passo lento e resoluto dele abre caminho: você pode (decida antes de rolar) somar **+2**, mas sofrer **Perder Momentum (-1)**."
      },
      {
        "marked": false,
        "rawText": "Seu mamute é uma besta de carga. Quando fizer um movimento que exija rolar **+suprimentos**, você pode rolar **+saúde do mamute** no lugar."
      },
      {
        "marked": false,
        "rawText": "Quando **Atacar** ou **Revidar** cavalgando seu mamute esmagador contra um grupo de inimigos, some **+2**. Em um **sucesso forte com resultado duplo**, o chão treme sob seu avanço; marque progresso."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Companion/OWL",
    "assetTypeId": "Starforged/Assets/Companion",
    "sourceTitle": "Legacy Iron",
    "type": "Companion",
    "title": "Coruja (Owl)",
    "originalTitle": "Owl",
    "inputLabel": "Nome",
    "trackLabel": "Saúde",
    "track": {
      "max": 3,
      "min": 0,
      "value": 3
    },
    "items": [
      {
        "marked": true,
        "rawText": "Quando **Reabastecer** à noite enviando sua coruja para caçar, role **+saúde dela**. Quando **Entrar na Luta** contra uma emboscada na escuridão, some **+1** e receba **+1 de momentum** em um sucesso."
      },
      {
        "marked": false,
        "rawText": "Quando fizer um movimento aproveitando o conhecimento secreto da sua coruja para realizar algo místico, escolha (antes de rolar) somar **+1** ou receber **+1 de momentum** em um sucesso."
      },
      {
        "marked": false,
        "rawText": "Quando **Enfrentar a Morte**, a presença da sua coruja sobrevoa o limiar tecendo esperança e memória no destino; receba **+momentum igual à saúde dela** antes de rolar. Em um **sucesso forte**, marque **2 traços (*ticks*)** na sua trilha de legado de **Vínculos**."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Companion/RAVEN",
    "assetTypeId": "Starforged/Assets/Companion",
    "sourceTitle": "Legacy Iron",
    "type": "Companion",
    "title": "Corvo (Raven)",
    "originalTitle": "Raven",
    "inputLabel": "Nome",
    "trackLabel": "Saúde",
    "track": {
      "max": 2,
      "min": 0,
      "value": 2
    },
    "items": [
      {
        "marked": true,
        "rawText": "Seu corvo atende ao seu chamado. Quando **Garantir uma Vantagem**, **Ganhar Terreno** ou **Enfrentar o Perigo** usando seu corvo astuto para realizar truques (como criar uma distração ou furtar um objeto pequeno), some **+2** e receba **+1 de momentum** em um sucesso."
      },
      {
        "marked": false,
        "rawText": "Seu corvo é diligente e carrega mensagens por você. Você pode **Garantir uma Vantagem**, **Reunir Informações** ou **Compelir** à distância usando-o. Se o fizer, receba **+2 de momentum** em um sucesso."
      },
      {
        "marked": false,
        "rawText": "Quando **Enfrentar a Morte**, seu corvo se manifesta como uma criatura sábia; some **+saúde dele**. Em um **sucesso forte**, marque **1 traço (*tick*)** na sua trilha de legado de **Vínculos**."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Companion/WYVERN",
    "assetTypeId": "Starforged/Assets/Companion",
    "sourceTitle": "Legacy Iron",
    "type": "Companion",
    "title": "Serpe Alada (Wyvern)",
    "originalTitle": "Wyvern",
    "inputLabel": "Nome",
    "trackLabel": "Saúde",
    "track": {
      "max": 5,
      "min": 0,
      "value": 5
    },
    "items": [
      {
        "marked": true,
        "rawText": "Sua serpe não vai devorar você. Por enquanto. Quando **Empreender uma Expedição** ou **Traçar um Curso** com ela e obtiver um sucesso, você pode usar **Sacrificar Recursos (-1)** para saciar seu apetite em troca de **+2 de momentum**."
      },
      {
        "marked": false,
        "rawText": "Quando **Atacar** ordenando que sua serpe selvagem avance, role **+coração**. Em um **sucesso fraco**, marque progresso. Em um **sucesso forte**, marque progresso **duas vezes** enquanto a fúria dela destroça a oposição."
      },
      {
        "marked": false,
        "rawText": "Quando fizer o movimento **Companheiro Sofre um Golpe** pela serpe, seu couro blindado e resistência primordial se destacam; some **+2** e receba **+1 de momentum** em um sucesso."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/AEGISMITH",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Forjador de Égides (Aegismith)",
    "originalTitle": "Aegismith",
    "items": [
      {
        "marked": true,
        "rawText": "Quando fabricar um amuleto biossintético ou campo protetor personalizado, descreva-o e nomeie a pessoa específica ou o tipo de criatura contra o qual protege. Role **+centelha**. Em um **sucesso forte**, o portador soma **+2** ao se opor ao alvo designado em um movimento (se tirar **1 no dado de ação**, a carga se esgota e o artefato desliga). Em um **sucesso fraco**, como acima, mas o bônus é **+1** em vez de **+2**."
      },
      {
        "marked": false,
        "rawText": "O portador pode usar **Ajudar seu Aliado** aproveitando as propriedades do artefato. Se o fizer, recebe **+1 de momentum**."
      },
      {
        "marked": false,
        "rawText": "Como acima, e você pode configurar o artefato para defender contra anomalias e fenômenos hostis — como ataques psiônicos, patógenos alienígenas ou distorções da realidade."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/ALCHEMIST",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Alquimista (Alchemist)",
    "originalTitle": "Alchemist",
    "items": [
      {
        "marked": true,
        "rawText": "Quando criar um elixir, escolha um atributo a ser afetado. Use **Sacrificar Recursos (-2)** e role **+centelha**. Em um **sucesso forte**, você cria uma dose. Quem consumi-la deve **Enfrentar o Perigo** e obter um sucesso; depois disso, soma **+1** em movimentos com o atributo escolhido até que sua saúde, espírito ou momentum caia abaixo de `+1`, ou até tirar **1 no dado de ação**. Em um **sucesso fraco**, como acima, mas ao **Sacrificar Recursos**, sofra **-3** em vez de **-2**."
      },
      {
        "marked": false,
        "rawText": "Como acima, e você pode escolher **dois efeitos** para uma única dose ou criar **duas doses** do mesmo efeito, mas isso exige tempo extra; ao preparar assim, faça **Perder Momentum (-2)**."
      },
      {
        "marked": false,
        "rawText": "Quando preparar um elixir, some **+1** e receba **+1 de momentum** em um sucesso."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/ATTUNER",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Sintonizador (Attuner)",
    "originalTitle": "Attuner",
    "items": [
      {
        "marked": true,
        "rawText": "Quando focar sua mente e sintonizar uma arma a campos de energia latentes, role **+coração**. Em um **sucesso forte**, a arma fica energizada: quando o portador fizer um movimento para infligir dano com ela e obtiver sucesso, marque progresso (se tirar **1 no dado de ação**, o efeito se perde). Em um **sucesso fraco**, como acima, mas a sintonização drena você; faça um **movimento de sofrimento (-2)**."
      },
      {
        "marked": false,
        "rawText": "Uma vez por combate, o portador pode disparar uma sobrecarga da arma para obter um **sucesso forte automático** ao **Atacar** ou **Revidar**. Se o fizer, a energia instável o atinge; faça **Suportar Estresse (-1)**."
      },
      {
        "marked": false,
        "rawText": "Uma vez por sintonização, o portador pode descarregar a energia da arma para obter um **sucesso forte automático** no movimento **Curar**, recebendo **+1 de momentum**."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/BERSERKER",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Frenético (Berserker)",
    "originalTitle": "Berserker",
    "items": [
      {
        "marked": true,
        "rawText": "Quando **Atacar** ou **Revidar** liberando sua fúria (decida antes de rolar), marque progresso em um sucesso. Em seguida, escolha um:\n  * **Forçar o limite:** **Suportar Dano (-1)**.\n  * **Perder o controle:** **Suportar Estresse (-1)**."
      },
      {
        "marked": false,
        "rawText": "Quando **Suportar Dano** com saúde maior que `0`, você pode deixar a dor inflamar sua fúria (decida antes de rolar). Se obtiver um **sucesso forte** e escolher abraçar a dor, receba **+momentum igual à sua saúde restante**. Um **sucesso fraco** conta como **falha**."
      },
      {
        "marked": false,
        "rawText": "Para entrar em estado de frenesi, faça **Suportar Estresse (-2)**. Durante o frenesi, você só pode realizar movimentos de combate e sofrimento, somando **+1** neles. Para retornar ao estado normal, faça **Perder Momentum (-1)**."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/BINDER",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Vinculador de Feras (Binder)",
    "originalTitle": "Binder",
    "rawSubtitle": "Se você estiver vestido com peles da natureza selvagem...",
    "items": [
      {
        "marked": true,
        "rawText": "Quando vestir a pele de uma criatura e dançar sob o luar, role **+centelha**. Em um **sucesso forte**, o portador soma **+1** em movimentos com o atributo ligado à essência principal da criatura (*velocidade — Gume; resistência — Ferro; afinidade — Coração; furtividade — Sombra; astúcia — Centelha*). Se tirar **1 no dado de ação** usando a pele, o efeito se perde. Em um **sucesso fraco**, como acima, mas o espírito da criatura resiste; faça **Suportar Estresse (-2)**."
      },
      {
        "marked": false,
        "rawText": "Como acima, e você pode realizar o ritual com a pele de uma criatura rara. Se o fizer, faça **Suportar Estresse (-3)** em um sucesso fraco, e o portador soma **+2** (em vez de **+1**)."
      },
      {
        "marked": false,
        "rawText": "Quando o portador fizer um **movimento de limiar** (*Enfrentar a Morte* ou *Enfrentar a Desolação*), a pele se rompe pelo peso do destino liberando sua essência; ele deve **rerrolar um dado**."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/ENHANCED",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Aprimorado (Enhanced)",
    "originalTitle": "Enhanced",
    "rawSubtitle": "- **Impulsionador Neuroespinhal:** Agilidade (*Gume*) / Saúde\n- **Reforçador de Fibras:** Ferro / Saúde\n- **Manto Cortical Neural:** Sombra / Espírito\n- **Potencializador de Ondas Cerebrais:** Centelha / Espírito",
    "items": [
      {
        "marked": true,
        "rawText": "Você foi alterado com um implante biotecnológico permanente. Quando fizer um movimento que use o atributo do implante, some **+1**. Se tirar **1 no dado de ação**, faça um **movimento de sofrimento** com o medidor associado (além de qualquer outro desfecho do movimento)."
      },
      {
        "marked": false,
        "rawText": "Como acima, mas você pode escolher somar **+2**. Se o fizer, faça o movimento de sofrimento se tirar **1 ou 2 no dado de ação**."
      },
      {
        "marked": false,
        "rawText": "Quando **Enfrentar a Morte** ou **Enfrentar a Desolação**, você pode rolar **+atributo do implante** em vez de **+coração**."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/GENEWEAVER",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Tecelão Genético (Geneweaver)",
    "originalTitle": "Geneweaver",
    "items": [
      {
        "marked": true,
        "rawText": "Quando criar um módulo bioadaptativo codificado com o DNA de uma criatura, role **+centelha**. Em um **sucesso forte**, o portador soma **+1** em movimentos com o atributo ligado à característica principal da criatura (*velocidade — Gume; resistência — Ferro; afinidade — Coração; furtividade — Sombra; astúcia — Centelha*). Se tirar **1 no dado de ação** usando o módulo, o efeito se perde. Em um **sucesso fraco**, como acima, mas o retorno neural é perturbador; faça **Suportar Estresse (-2)**."
      },
      {
        "marked": false,
        "rawText": "Como acima, e você pode fazer interface usando um módulo de espécime raro ou alfa. Se o fizer, faça **Suportar Estresse (-3)** em um sucesso fraco, e o portador soma **+2** (em vez de **+1**)."
      },
      {
        "marked": false,
        "rawText": "Quando o portador fizer um **movimento de limiar**, a trava de segurança do módulo dispara e sobrecarrega; ele deve **rerrolar um dado**."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/HONORBOUND",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Jurado à Honra (Honorbound)",
    "originalTitle": "Honorbound",
    "items": [
      {
        "marked": true,
        "rawText": "Quando fizer um movimento confiando na honra de outra pessoa ou em seu próprio ideal de retidão, some **+1** e receba **+1 de momentum** em um sucesso."
      },
      {
        "marked": false,
        "rawText": "Uma vez por combate, quando estiver **em má posição (apuros)**, você pode descrever como seus votos lhe dão força e arriscar tudo. Se o fizer, você assume **o controle**. No seu próximo movimento nesse encontro, pode **rerrolar um dado de desafio**; em uma **falha**, deve sofrer uma consequência terrível."
      },
      {
        "marked": false,
        "rawText": "Quando **Cumprir seu Juramento** e obtiver uma **falha**, você pode **rerrolar um dado de desafio**. Se falhar novamente, reduza seu **espírito máximo em 1** (você recupera esse espírito máximo perdido na próxima vez que *Cumprir seu Juramento* com um **sucesso forte**)."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/INVOKER",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Invocador (Invoker)",
    "originalTitle": "Invoker",
    "trackLabel": "Carga",
    "track": {
      "max": 6,
      "min": 0,
      "value": 6
    },
    "items": [
      {
        "marked": true,
        "rawText": "Quando absorver as energias latentes do ambiente, role **+centelha**. Em um **sucesso forte**, receba o valor do seu dado de ação como **+carga**. Depois, você pode **Garantir uma Vantagem** ou **Enfrentar o Perigo** rolando **+carga** para criar um efeito menor; se o fizer, sofra **-1 carga** e receba **+1 de momentum** em um sucesso. Em um **sucesso fraco** ao absorver, como acima, mas o esforço cobra seu preço; faça **Suportar Estresse (-2)**."
      },
      {
        "marked": false,
        "rawText": "Como acima, e você também pode **Compelir** rolando **+carga** ao entrelaçar essas energias na sua interação."
      },
      {
        "marked": false,
        "rawText": "Quando tiver pelo menos **4 cargas**, você pode **Enfrentar o Perigo** liberando todas de uma vez em uma demonstração dramática. Em um sucesso, realize um grande feito místico e receba metade da carga gasta (arredondada para cima) como **+momentum**."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/KEEN_SINGER",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Cantor Fúnebre (Keen Singer)",
    "originalTitle": "Keen Singer",
    "items": [
      {
        "marked": true,
        "rawText": "Quando segurar uma arma e entoar um lamento por aqueles que ela matou, role **+coração**. Em um **sucesso forte**, a arma fica imbuída de energia sobrenatural: quando o portador fizer um movimento para infligir dano e obtiver sucesso, marque progresso (se tirar **1 no dado de ação**, o efeito se perde). Em um **sucesso fraco**, como acima, mas as vozes dos mortos se juntam ao canto; faça um **movimento de sofrimento (-2)**."
      },
      {
        "marked": false,
        "rawText": "Uma vez por combate, o portador pode obter um **sucesso forte automático** ao **Atacar** ou **Revidar**. Se o fizer, a energia é angustiante; faça **Suportar Estresse (-1)**."
      },
      {
        "marked": false,
        "rawText": "Uma vez por imbuimento, o portador pode drenar a energia da arma para obter um **sucesso forte automático** no movimento **Curar**, recebendo **+1 de momentum**."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/LEECH",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Sanguessuga (Leech)",
    "originalTitle": "Leech",
    "items": [
      {
        "marked": true,
        "rawText": "Quando marcar suas mãos ou arma com uma intrincada runa de sangue, role **+ferro**. Em um **sucesso forte**, a runa clama por sangue fresco: uma única vez, ao fazer um movimento para infligir dano, **rerrole quaisquer dados** e marque **dois progressos** em um sucesso; depois, para cada progresso marcado, receba **+1** e aloque como **+saúde** ou **+momentum**. Em um **sucesso fraco**, como acima, mas a runa se desestabiliza e este ativo conta como um **impacto** até que a sede dela seja saciada."
      },
      {
        "marked": false,
        "rawText": "Como acima, e você também pode tocar um aliado ou companheiro para deixar que ele receba qualquer parcela desses pontos como **+saúde** ou **+momentum**."
      },
      {
        "marked": false,
        "rawText": "Quando **Curar** invocando o padrão da runa de sangue para extrair venenos e fechar feridas, **rerrole quaisquer dados**, mas um **sucesso fraco** conta como **falha** pelo desgaste do ritual."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/LIGHTBEARER",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Portador da Luz (Lightbearer)",
    "originalTitle": "Lightbearer",
    "trackLabel": "Luz",
    "track": {
      "max": 6,
      "min": 0,
      "value": 6
    },
    "items": [
      {
        "marked": true,
        "rawText": "Quando se concentrar em uma fonte de luz e capturar sua essência, role **+centelha**. Em um **sucesso forte**, receba **+6 luz**. Em um **sucesso fraco**, receba **+3 luz**. Depois, ao fazer um movimento usando sua luz, sofra **-1 luz** e receba **+1 de momentum** em um sucesso (se o movimento for para superar ou navegar na escuridão, some também **+2**)."
      },
      {
        "marked": false,
        "rawText": "Quando **Atacar** ou **Revidar** usando sua luz contra seres das trevas, escolha a quantidade de luz a liberar e role **+luz** (em vez de ferro ou agilidade), sofrendo **-luz** igual à quantidade escolhida. Em um sucesso, marque progresso."
      },
      {
        "marked": false,
        "rawText": "Quando **Curar** usando sua luz, some **+1** e sofra **-1 luz**."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/LONG_ARM",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Bastão Longo (Long-Arm)",
    "originalTitle": "Long-Arm",
    "rawSubtitle": "Se você empunhar um cajado ou bastão...",
    "items": [
      {
        "marked": true,
        "rawText": "Em suas mãos, um simples bastão pode ser uma arma mortal. Quando fizer um movimento para infligir dano com ele, escolha um (antes de rolar):\n  * **Golpe contundente:** Marque progresso em um sucesso.\n  * **Golpe de precisão:** Role **+gume** em vez de **+ferro**, some **+1** e receba **+1 de momentum** em um sucesso."
      },
      {
        "marked": false,
        "rawText": "Quando **Ganhar Terreno** usando seu bastão para desarmar, derrubar, empurrar ou atordoar um inimigo, some **+1** e receba **+2 de momentum** em um sucesso."
      },
      {
        "marked": false,
        "rawText": "Quando **Empreender uma Expedição** ou **Traçar um Curso** e obtiver um **sucesso forte** (ou acompanhar um aliado que obtenha sucesso forte nesse movimento), seu bastão oferece apoio e conforto na jornada; receba **+1 de espírito**."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/NANOPHAGE",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Nanófago (Nanophage)",
    "originalTitle": "Nanophage",
    "items": [
      {
        "marked": true,
        "rawText": "Quando infundir suas mãos ou arma com um padrão de nanitas, role **+centelha**. Em um **sucesso forte**, o padrão entra em estado de extração: uma única vez, ao fazer um movimento para infligir dano, **rerrole quaisquer dados** e marque **dois progressos** em um sucesso; depois, para cada progresso marcado, receba **+1** e aloque como **+saúde** ou **+momentum**. Em um **sucesso fraco**, como acima, mas os nanitas se desestabilizam e este ativo conta como um **impacto** até o padrão ser descarregado."
      },
      {
        "marked": false,
        "rawText": "Como acima, e você também pode tocar um aliado ou companheiro para deixar que ele receba qualquer parcela desses pontos como **+saúde** ou **+momentum**."
      },
      {
        "marked": false,
        "rawText": "Quando **Curar** usando o padrão para extrair toxinas ou reparar danos celulares, **rerrole quaisquer dados**, mas um **sucesso fraco** conta como **falha** pela sobrecarga dos nanitas em seu organismo."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/RIDER",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Cavaleiro (Rider)",
    "originalTitle": "Rider",
    "rawSubtitle": "Se você estiver com seu companheiro de montaria...",
    "items": [
      {
        "marked": true,
        "rawText": "Quando **Curar** sua montaria ou fizer um movimento para acalmá-la ou encorajá-la, some **+1** e receba **+1 de momentum** em um sucesso."
      },
      {
        "marked": false,
        "rawText": "Quando **Empreender uma Expedição** ou **Traçar um Curso**, você pode exigir mais da sua montaria e somar **+1** (após rolar). Se o fizer, ela sente o desgaste; faça o movimento **Companheiro Sofre um Golpe (-1)**."
      },
      {
        "marked": false,
        "rawText": "Quando **Enfrentar o Perigo** ou **Reagir Sob Fogo** em uma situação perigosa sobre a sela, confie nos instintos da sua montaria: some **+saúde dela**, mas um **sucesso fraco** conta como **falha**."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/SHIELD_BEARER",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Escudeiro (Shield-Bearer)",
    "originalTitle": "Shield-Bearer",
    "rawSubtitle": "Se você empunhar um escudo...",
    "items": [
      {
        "marked": true,
        "rawText": "Quando **Enfrentar o Perigo** ou **Reagir Sob Fogo** usando seu escudo como cobertura, some **+1**. Quando **Revidar** de perto usando o escudo, some **+1** e receba **+1 de momentum** em um **sucesso forte**."
      },
      {
        "marked": false,
        "rawText": "Quando **Entrar na Luta** encarando um inimigo com o escudo erguido, fixe seu dado de ação em **4**. Em um sucesso, receba **+2 de momentum**."
      },
      {
        "marked": false,
        "rawText": "Quando for forçado a **Suportar Dano** em combate, você pode sacrificar seu escudo para ignorar todo o dano. Se o fizer, o escudo é destruído e você recebe **+2 de momentum**. Uma vez por combate, você também assume **o controle** ao sacrificar seu escudo dessa forma."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/SIGHTED",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Vidente / Perceptivo (Sighted)",
    "originalTitle": "Sighted",
    "items": [
      {
        "marked": true,
        "rawText": "Quando fizer um movimento para identificar, detectar ou interagir com uma força anômala ou ser místico, some **+1** e receba **+1 de momentum** em um sucesso. Se no primeiro encontro obtiver um **sucesso forte**, marque **1 traço (*tick*)** na sua trilha de legado de **Descobertas**."
      },
      {
        "marked": false,
        "rawText": "Quando **Enfrentar o Perigo** ou **Suportar Estresse** como resultado direto de interagir com uma força anômala ou ser místico, some **+1**. Em um **sucesso forte**, você pode **Consultar o Oráculo** (tabela Sim/Não) sobre essa força ou ser e receber **+2 de momentum** se a resposta for útil."
      },
      {
        "marked": false,
        "rawText": "Quando fizer um movimento estudando ou focando em alguém ou algo em uma situação tensa, você pode (após rolar) perfurar o véu da percepção: **rerrole quaisquer dados**, mas um **sucesso fraco** conta como **falha**."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/SKIRMISHER",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Lanceiro (Skirmisher)",
    "originalTitle": "Skirmisher",
    "rawSubtitle": "Se você empunhar uma lança...",
    "items": [
      {
        "marked": true,
        "rawText": "Quando **Reagir Sob Fogo** mantendo um inimigo à distância com o alcance da lança ou firmando-a contra uma investida, role **+ferro** ou **+gume**. Em um sucesso:\n  * **Ferro:** Faça **Atacar** (se estiver no controle) ou **Revidar** agora, somando **+1**.\n  * **Gume:** Receba **+2 de momentum**."
      },
      {
        "marked": false,
        "rawText": "Quando **Atacar** de perto, você pode tentar cravar/fincar sua lança no alvo (decida antes de rolar). Se o fizer, marque progresso **duas vezes** em um sucesso. Se a luta continuar com a lança cravada, você pode usar **Ganhar Terreno** ou **Reagir Sob Fogo** (`+ferro`) para recuperá-la."
      },
      {
        "marked": false,
        "rawText": "Quando **Ganhar Terreno** investindo para o corpo a corpo com a lança em riste, role um dado de desafio extra e fique com os **dois menores**. Um **sucesso fraco** conta então como **sucesso forte**."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/SLINGER",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Fundibulário (Slinger)",
    "originalTitle": "Slinger",
    "rawSubtitle": "Se você empunhar uma funda...",
    "inputLabel": "Valor Marcado",
    "trackLabel": "Algibeira",
    "track": {
      "max": 5,
      "min": 0,
      "value": 5
    },
    "items": [
      {
        "marked": true,
        "rawText": "Quando **Atacar** com sua funda e obtiver um **sucesso forte**, marque progresso. Quando **Entrar na Luta** lançando uma saraivada de projéteis contra o inimigo, marque progresso em um sucesso."
      },
      {
        "marked": false,
        "rawText": "Quando **Atacar** lançando pedras contra um inimigo que avança, você pode mantê-lo recuado. Se o fizer (decida após rolar), assuma **o controle** em um **sucesso fraco**, mas faça **Perder Momentum (-1)**."
      },
      {
        "marked": false,
        "rawText": "Quando **Garantir uma Vantagem** preparando pedras de qualidade ou material especial e obtiver sucesso, receba **+5 na Algibeira** e anote o valor do seu dado de ação. Depois, ao fazer um movimento usando essas pedras, sofra **-1 na Algibeira**; se o menor dado de desafio cair exatamente no valor marcado, obtenha um **sucesso forte automático**."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/SUNDERER",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Machadeiro (Sunderer)",
    "originalTitle": "Sunderer",
    "rawSubtitle": "Se você empunhar um machado...",
    "items": [
      {
        "marked": true,
        "rawText": "Quando **Atacar** ou **Revidar**, escolha um:\n  * **Abrir caminho:** Some **+1** e receba **+1 de momentum** em um sucesso.\n  * **Golpe brutal:** Marque progresso em um sucesso, mas faça **Perder Momentum (-2)**."
      },
      {
        "marked": false,
        "rawText": "Com seu machado em mãos, quando **Compelir**, **Entrar na Luta** ou **Ganhar Terreno** usando a promessa de violência, some **+1** e receba **+1 de momentum** em um sucesso. Em um **sucesso forte com resultado duplo**, receba **+1 de momentum** adicional."
      },
      {
        "marked": false,
        "rawText": "Quando prestar tributo a um inimigo abatido (*Formidável* ou maior), escolha como:\n  * **Sangrar por ele:** **Suportar Dano (-sua escolha)**.\n  * **Lamentar por ele:** **Suportar Estresse (-sua escolha)**.\n  Em um sucesso, na próxima vez que **Atacar** ou **Revidar**, marque progresso igual à redução de sofrimento escolhida."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/TALISMAN_MAKER",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Criador de Talismãs (Talisman Maker)",
    "originalTitle": "Talisman Maker",
    "items": [
      {
        "marked": true,
        "rawText": "Quando criar um amuleto, descreva-o e nomeie a pessoa ou criatura específica contra a qual protege. Role **+centelha**. Em um **sucesso forte**, o portador soma **+2** ao se opor ao alvo designado em um movimento (se tirar **1 no dado de ação**, o efeito se perde). Em um **sucesso fraco**, como acima, mas o bônus é **+1** em vez de **+2**."
      },
      {
        "marked": false,
        "rawText": "Como acima, e você pode criar um amuleto que auxilie o portador contra **todas as ameaças sobrenaturais**, como rituais místicos ou horrores."
      },
      {
        "marked": false,
        "rawText": "O portador pode usar **Ajudar seu Aliado** aproveitando as propriedades do talismã. Se o fizer, recebe **+1 de momentum**."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/TETHERER",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Ancorador (Tetherer)",
    "originalTitle": "Tetherer",
    "items": [
      {
        "marked": true,
        "rawText": "Quando sincronizar com a assinatura única de um local — seja por dados ambientais, resíduo psíquico ou entidades místicas — role **+coração**. Em um **sucesso forte**, você está ancorado: ao **Empreender uma Expedição** para retornar, pode rolar **+espírito** ou **+coração**; ao **Concluir uma Expedição**, receba **+3 de momentum** em um sucesso (a âncora se perde se você sincronizar em outro lugar). Em um **sucesso fraco**, como acima, mas o processo é angustiante; faça **Suportar Estresse (-2)**."
      },
      {
        "marked": false,
        "rawText": "Como acima, e você também pode **rerrolar quaisquer dados** quando **Fazer Escala** no local ancorado."
      },
      {
        "marked": false,
        "rawText": "Quando fizer qualquer movimento no local ancorado, você pode recorrer à assinatura para obter percepção ou proteção: **rerrole quaisquer dados**, mas faça **Suportar Estresse (-2)** pela tensão do vínculo."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/THUNDERBRINGER",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Portador do Trovão (Thunderbringer)",
    "originalTitle": "Thunderbringer",
    "rawSubtitle": "Se você empunhar um martelo poderoso...",
    "items": [
      {
        "marked": true,
        "rawText": "Quando fizer um movimento fazendo uma demonstração imponente com seu martelo ou intimidando com ele, **rerrole quaisquer dados** e receba **+1 de momentum** em um sucesso."
      },
      {
        "marked": false,
        "rawText": "Quando **Atacar** um inimigo para derrubá-lo, atordoá-lo ou desequilibrá-lo, receba **+2 de momentum** em um sucesso. Em um **sucesso forte**, você também cria uma abertura e soma **+1** no seu próximo movimento."
      },
      {
        "marked": false,
        "rawText": "Uma vez por combate, quando estiver **em má posição (apuros)**, você pode arriscar tudo tomando o controle do encontro e **Atacar** com toda a sua fúria e força. Se o fizer (decida antes de rolar), **rerrole quaisquer dados** e marque progresso em um **sucesso forte**, mas um **sucesso fraco** conta como **falha**."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/TOTEM_MASTER",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Mestre do Totem (Totem Master)",
    "originalTitle": "Totem Master",
    "items": [
      {
        "marked": true,
        "rawText": "Quando se concentrar em um objeto vinculado ao seu companheiro — seja um amuleto esculpido ou um relé neural — role **+coração**. Em um **sucesso forte**, vocês ficam sincronizados: some **+1** e receba **+1 de momentum** em um sucesso sempre que usar uma habilidade de companheiro (se tirar **1 no dado de ação**, o efeito se perde). Em um **sucesso fraco**, como acima, mas o vínculo é perturbador; faça **Suportar Estresse (-1)**."
      },
      {
        "marked": false,
        "rawText": "Como acima, e você também pode perceber a realidade através dos sentidos do seu companheiro enquanto faz movimentos auxiliados por ele, mesmo estando distantes."
      },
      {
        "marked": false,
        "rawText": "Quando você ou seu companheiro vinculado sofrer **-saúde** ou **-espírito**, você pode transferir a penalidade entre vocês (escolha quem a sofre naquele movimento). Se o fizer, o vínculo se rompe até você se concentrar novamente no objeto."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/VISAGER",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Pintor de Semblantes (Visager)",
    "originalTitle": "Visager",
    "items": [
      {
        "marked": true,
        "rawText": "Quando aplicar uma marca ritual, pigmento adaptativo ou padrão de nanitas que influencie as emoções alheias, role **+centelha**. Em um **sucesso forte**, some **+2** e receba **+1 de momentum** em um sucesso ao **Garantir uma Vantagem** ou **Compelir** usando medo ou intimidação (se tirar **1 no dado de ação**, o efeito se perde). Em um **sucesso fraco**, como acima, mas o processo é doloroso ou desgastante; faça **Suportar Dano (-2)**."
      },
      {
        "marked": false,
        "rawText": "Como acima, e você também soma **+1** ao **Atacar**, **Revidar** ou **Batalhar** enquanto seu semblante atua a seu favor."
      },
      {
        "marked": false,
        "rawText": "Quando **Entrar na Luta** impondo sua presença, você pode **rerrolar um dado de desafio**. Se o fizer, em um **sucesso fraco** você só pode escolher assumir **o controle**."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Path/WARDER",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Legacy Iron",
    "type": "Path",
    "title": "Protetor de Círculos / Anomalista (Warder)",
    "originalTitle": "Warder",
    "items": [
      {
        "marked": true,
        "rawText": "Quando traçar um círculo amplo espalhando sal (ou configurando um perímetro anômalo), role **+centelha**. Em um **sucesso forte**, escolha dois; em um **sucesso fraco**, escolha um:\n  * Quando um inimigo cruzar a barreira pela primeira vez, receba **+1 de momentum**.\n  * Na primeira vez que fizer um movimento para infligir dano dentro da barreira, marque progresso em um sucesso.\n  * Sua barreira/anomalia tem chance *\"Provável\"* (*Consultar o Oráculo*) de prender ou dificultar alguém dentro dela."
      },
      {
        "marked": false,
        "rawText": "Como acima, e os efeitos do seu círculo são aprimorados (**+2 de momentum**, **dois progressos** e chance *\"Quase Certa\"*)."
      },
      {
        "marked": false,
        "rawText": "Quando criar o círculo/barreira, some **+2** e receba **+1 de momentum** em um sucesso."
      }
    ]
  },
  {
    "dfId": "LegacyIron/Assets/Deed/MASKED",
    "assetTypeId": "Starforged/Assets/Deed",
    "sourceTitle": "Legacy Iron",
    "type": "Deed",
    "title": "Mascarado (Masked)",
    "originalTitle": "Masked",
    "rawSubtitle": "Uma vez que você **Forje um Vínculo** com uma cultura que lhe presenteie com uma máscara de madeira exótica...\n- **Madeira-Trovão (*Thunderwood*):** Agilidade (*Gume*) / Saúde\n- **Madeira-Sangue (*Bloodwood*):** Ferro / Saúde\n- **Madeira-Fantasma (*Ghostwood*):** Sombra / Espírito\n- **Madeira-Sussurro (*Whisperwood*):** Centelha / Espírito",
    "items": [
      {
        "marked": true,
        "rawText": "Quando vestir a máscara e fizer um movimento que use o atributo dela, some **+1**. Se tirar **1 no dado de ação**, faça um **movimento de sofrimento** com o medidor associado (além de qualquer outro desfecho do movimento)."
      },
      {
        "marked": false,
        "rawText": "Como acima, mas você pode escolher somar **+2** (decida antes de rolar). Se o fizer, faça o movimento de sofrimento se tirar **1 ou 2 no dado de ação**."
      },
      {
        "marked": false,
        "rawText": "Quando fizer um **movimento de limiar** vestindo a máscara, você pode rolar **+atributo dela** em vez de **+coração**."
      }
    ]
  },
  {
    "dfId": "Gatito/Assets/Path/Qu_mico",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Ativos do Gatito",
    "type": "Path",
    "title": "Químico",
    "originalTitle": "Químico",
    "inputLabel": "Narco Ativo",
    "items": [
      {
        "marked": true,
        "rawText": "Você sabe dosar narcos do Ermo para extrair o máximo do corpo e da mente (embora ainda não saiba fabricá-los). Antes de uma rolagem de ação, use **Sacrificar Recursos (-2)** e escolha um composto abaixo. Até o **fim da cena**, você soma **+1 nas rolagens de ação** com o atributo correspondente (não se aplica a movimentos de progresso). Apenas um narco pode estar ativo por vez; consumir outro substitui o efeito anterior.\n  * **Jet:** Agilidade (*Gume*)\n  * **Mentats:** Raciocínio / Astúcia (*Centelha*)\n  * **Psycho:** Vigor / Poderio (*Ferro*)\n  * **Álcool:** Empatia / Vontade (*Coração*)\n  * **Calmex:** Furtividade / Subterfúgio (*Sombra*)",
        "name": "Usuário"
      },
      {
        "marked": false,
        "rawText": "Você domina o preparo e o refino de narcos (podendo sintetizar suas próprias doses em campo ou preparar uma dose para um aliado). Ao ativar um narco usando **Sacrificar Recursos (-2)**, você pode rolar **+centelha** para potencializar a fórmula:\n  * **Sucesso forte:** A dose sai concentrada; o bônus sobe para **+2 até o fim da cena**.\n  * **Sucesso fraco:** A fórmula estabiliza no padrão; o narco concede o **+1 base** até o fim da cena, sem custos adicionais.\n  * **Falha:** A mistura desanda; o narco ainda concede o **+1 base** até o fim da cena, mas você deve **Pagar o Preço**.",
        "name": "Químico"
      },
      {
        "marked": false,
        "rawText": "Quando rolar **+centelha** para potencializar um narco pela habilidade *Químico*, some **+1**. Além disso, sempre que ativar um narco (no Nível 1 ou 2), receba **+1 de momentum**.",
        "name": "Fórmula Refinada"
      }
    ]
  },
  {
    "dfId": "Gatito/Assets/Path/POWER_ARMOR",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Ativos do Gatito",
    "type": "Path",
    "title": "Armadura Motorizada",
    "originalTitle": "Armadura Motorizada",
    "rawSubtitle": "Se você estiver vestindo sua Armadura Motorizada (modelo: `_________________`)...",
    "inputLabel": "Modelo da Armadura",
    "trackLabel": "Blindagem",
    "track": {
      "max": 4,
      "min": 0,
      "value": 4
    },
    "items": [
      {
        "marked": true,
        "rawText": "Seu traje selado ignora dano de queda, permite manusear armas pesadas sem esforço e reduz em **um nível** qualquer exposição à **Trilha de Radiação (0/40)** (exposições *Leves* são ignoradas). A armadura possui **4 de Blindagem**. Sempre que você precisar **Suportar Dano** por dano físico, balístico, explosivo ou de impacto, pode deixar as placas absorverem o golpe: ignore dano até o valor atual da sua Blindagem (sem rolar *Suportar Dano* se todo o dano for anulado) e sofra **-1 de Blindagem**. Se o dano superar sua Blindagem atual, sofra apenas a diferença normalmente. Ao chegar em **0 de Blindagem**, marque a armadura como **Quebrada** — enquanto estiver *Quebrada*, ela perde a selagem ambiental e não pode absorver dano nem acionar os demais sistemas. Para restaurá-la, use **Reparar**: gaste **3 pontos de reparo** para remover o estado *Quebrada* e **1 ponto** para recuperar **+1 de Blindagem**.",
        "name": "Chassi Blindado"
      },
      {
        "marked": false,
        "rawText": "Enquanto a armadura não estiver *Quebrada*, quando você fizer **Enfrentar o Perigo**, **Reagir Sob Fogo** ou **Ganhar Terreno** recorrendo à força bruta do chassi (arrombar, esmagar, erguer cargas) ou avançando de peito aberto sob fogo inimigo, você pode rolar **+Blindagem** (em vez do seu atributo; não se aplica a movimentos de progresso). Em um **sucesso forte**, receba **+1 de momentum**; em um **sucesso forte com resultado duplo**, você rompe as defesas ou intimida os inimigos com o peso do aço — receba **+1 de momentum adicional**.",
        "name": "Servos Hidráulicos"
      },
      {
        "marked": false,
        "rawText": "Enquanto a armadura não estiver *Quebrada*, seu chassi conta com propulsores a jato capazes de realizar saltos assistidos, alcançar coberturas elevadas e amortecer descidas de qualquer altitude. Quando queimar carga do Núcleo de Fusão para superar um obstáculo crítico, escapar de uma ameaça ou se reposicionar no alto em combate (decida **após rolar**), use **Sacrificar Recursos (-1)** para **rerrolar quaisquer dados**. Em um **sucesso forte**, receba **+1 de momentum** — ou **marque progresso**, se estiver em combate aterrissando diretamente sobre o alvo.",
        "name": "Módulo Jetpack"
      }
    ]
  },
  {
    "dfId": "Gatito/Assets/Path/BLADEDANCER",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Ativos do Gatito",
    "type": "Path",
    "title": "Dançarino da Lâmina",
    "originalTitle": "Dançarino da Lâmina",
    "rawSubtitle": "Se você empunhar uma lâmina leve e não vestir armadura pesada nem usar escudo...",
    "items": [
      {
        "marked": true,
        "rawText": "Sua técnica substitui a força bruta por velocidade, precisão ou leitura tática imbuída de magia. Quando **Atacar**, **Revidar** de perto ou **Batalhar**, você pode rolar **+gume** ou **+centelha** no lugar de **+ferro** e somar **+1** (não se aplica a movimentos de progresso).",
        "name": "Esgrima Arcana"
      },
      {
        "marked": false,
        "rawText": "Você combina passos acrobáticos e defesas arcanas para desviar ataques no último instante. Quando fizer **Reagir Sob Fogo** ou **Enfrentar o Perigo** para aparar ou se esquivar de um golpe, você pode rolar **+gume** ou **+centelha**, somar **+1** e receber **+1 de momentum** em um **sucesso forte**. Além disso, **uma vez por combate**, quando precisar **Suportar Dano** por um ataque que consiga perceber, reduza o dano sofrido em **1** — ou em **2**, se também usar **Perder Momentum (-2)** (se o dano chegar a 0, você desvia completamente sem fazer o movimento).",
        "name": "Dança Defensiva"
      },
      {
        "marked": false,
        "rawText": "Você transforma o embalo acumulado na luta em um único golpe decisivo. Quando estiver **no controle** e fizer **Tomar Ação Decisiva**, você pode **reiniciar seu Momentum positivo** para potencializar o desfecho:\n  * **Alvos até Formidável:** Antes de rolar os dados de desafio (`2d10`), substitua sua pontuação de progresso pelo valor que tinha no **Momentum** (se for maior que suas caixas preenchidas).\n  * **Alvos Extremos ou Épicos:** Após rolar os dados de desafio (`2d10`), **queime seu Momentum** para cancelar **um** dado de desafio inferior ao seu Momentum — ou **ambos**, se já tiver preenchido pelo menos **20/40 (5 caixas)** na trilha de combate.",
        "name": "Dança Final"
      }
    ]
  },
  {
    "dfId": "Gatito/Assets/Path/MAGIA",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Ativos do Gatito",
    "type": "Path",
    "title": "Magia",
    "originalTitle": "Magia",
    "inputLabel": "Foco / Catalisador",
    "additionalInputLabels": ["Atributo de Conjuração (Centelha, Coração ou Ferro)"],
    "items": [
      {
        "marked": true,
        "rawText": "Quando fizer **Verificar seu Equipamento** para improvisar um efeito mágico, poção ou pergaminho, em um **sucesso** escolha um: receba **+1 de momentum** adicional **ou** some **+1** no próximo movimento *(que não seja um movimento de progresso)* ao utilizar esse efeito."
      },
      {
        "marked": false,
        "rawText": "Quando fizer **Atacar**, **Revidar** ou **Batalhar** canalizando um efeito mágico, você pode rolar com o atributo escolhido para sua forma de usar magia e somar **+1**."
      },
      {
        "marked": false,
        "rawText": "Ao usar o nível 1 ou 2 deste ativo, você pode forçar o resultado **após rolar** para somar **+X** à sua pontuação de ação (até o máximo de **10**), pagando o custo de **(-X)** com **Suportar Estresse** ou **Suportar Dano** (você pode dividir o valor entre eles)."
      }
    ]
  },
  {
    "dfId": "Gatito/Assets/Path/HEROICO",
    "assetTypeId": "Starforged/Assets/Path",
    "sourceTitle": "Ativos do Gatito",
    "type": "Path",
    "title": "Heróico",
    "originalTitle": "Heróico",
    "items": [
      {
        "marked": true,
        "rawText": "Quando fizer **Suportar Dano**, você pode primeiro fazer **Perder Momentum** (-1, -2 ou -3) para anular uma quantidade equivalente de dano. Se ainda restar dano potencial e você escolher resistir ao dano com sua determinação, role **+espírito**."
      },
      {
        "marked": false,
        "rawText": "Quando fizer **Suportar Estresse**, você também pode **Perder Momentum** (-1, -2 ou -3) para anular o dano no seu espírito, e soma **+1** em movimentos de sofrimento."
      },
      {
        "marked": false,
        "rawText": "Quando fizer um **movimento de limiar**, você pode **Queimar Momentum** como em um movimento comum. Uma vez por sessão, se o resultado ainda for uma **falha**, trate como um **sucesso fraco**."
      }
    ]
  }
];

export const EXTRA_ASSETS: ISGAsset[] = EXTRA_ASSET_SEEDS.map((seed) => {
  const out: ISGAsset = {
    dfId: seed.dfId,
    assetTypeId: seed.assetTypeId,
    sourceTitle: seed.sourceTitle,
    type: seed.type,
    title: seed.title,
    originalTitle: seed.originalTitle,
    items: seed.items.map((it) => {
      const html = mdToHtml(it.rawText);
      return {
        name: it.name,
        originalName: it.name,
        text: html,
        rawText: it.rawText,
        originalText: html,
        originalRawText: it.rawText,
        marked: it.marked,
      };
    }),
  };

  if (seed.rawSubtitle) {
    const subHtml = mdToHtml(seed.rawSubtitle);
    out.subtitle = subHtml;
    out.originalSubtitle = subHtml;
    out.rawSubtitle = seed.rawSubtitle;
  }

  if (seed.inputLabel) {
    out.input = {
      label: seed.inputLabel,
      originalLabel: seed.inputLabel,
      text: '',
    };
  }

  if (seed.additionalInputLabels && seed.additionalInputLabels.length > 0) {
    out.additionalInputs = seed.additionalInputLabels.map((lbl) => ({
      label: lbl,
      originalLabel: lbl,
      text: '',
    }));
  }

  if (seed.track && seed.trackLabel) {
    out.track = { ...seed.track };
    out.trackLabel = seed.trackLabel;
    out.originalTrackLabel = seed.trackLabel;
  }

  return out;
});
