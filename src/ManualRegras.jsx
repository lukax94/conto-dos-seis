import { useMemo, useState } from 'react'
import {
  BookOpen,
  Search,
  X,
  Swords,
  Sparkles,
  Flame,
  Dices,
  TrendingUp,
  Shield,
  Users,
} from 'lucide-react'

const TOPICOS_REGRAS = [
  {
    id: 'atributos-criacao-testes',
    categoria: 'TESTES',
    titulo: 'Criação de Atributos (3d8), Testes (1d10) e Críticos',
    resumo: 'Atributos de 6 a 18; testes em 1d10 contra metade do atributo e dificuldade.',
    itens: [
      'Na criação, role 3d8 doze vezes (some os dois maiores e subtraia o menor; re-role se o resultado for menor que 6) e distribua nos atributos antes dos bônus de raça e classe.',
      'Vitalidade e Mana são roladas uma vez e multiplicadas por 5 para definir HP Máximo e PM Máximo (somando-se +5 máx/atual por ponto ganho nos níveis 2 a 20, sem limite de 18).',
      'Testes usam 1d10 contra metade do atributo ajustada pela dificuldade: Simples (sucesso automático), Comum (metade), Difícil (metade -2) e Extrema (metade -4).',
      'Em valor quebrado (ex.: metade 6,5), tirar o inteiro menor (6) passa; tirar o inteiro superior (7) exige nova rolagem (1d10 <= 5 passa).',
      'Dado 1 é Acerto Crítico (em ataque, permite escolher entre dobrar dados de defesa do alvo ou dobrar dados de dano) e Dado 10 é Erro Crítico (em combate, concede ataque de oportunidade simples ao alvo sem defesa).',
      'Ações fora da classe podem ser negadas pelo Mestre ou exigir teste em desvantagem (rola 2 dados e fica com o menor valor).',
    ],
  },
  {
    id: 'combate-acoes-turnos',
    categoria: 'COMBATE',
    titulo: 'Iniciativa, Turnos, Ações e Reações',
    resumo: 'Menor iniciativa age primeiro; cada turno tem Ação Principal, Ação Bônus e 1 Reação.',
    itens: [
      'A ordem de ação vai da menor iniciativa para a maior (quem tem menor iniciativa age primeiro); empates resolvem por menor Percepção ou rolagem extra.',
      'No seu turno, você possui 1 Ação Principal (atacar, usar habilidade, ação complexa ou item relevante) e 1 Ação Bônus (deslocamento de até 9m / 6 casas, ou ação simples/rápida sem custo a critério do Mestre).',
      'Usar Ação Principal + Ação Bônus para locomover-se permite avançar até 18m (12 casas).',
      'Cada personagem tem direito a apenas 1 Reação por rodada (aparar com Força, esquivar com Destreza e bloquear com Resistência não gastam reação).',
      'Alcance efetivo à distância padrão é de 12m (9 casas) e corpo a corpo tem alcance efetivo de 6m (4 casas); além disso, aplica-se -2 (ação difícil).',
    ],
  },
  {
    id: 'pressao-condicoes-desgaste-descanso',
    categoria: 'SOBREVIVENCIA',
    titulo: 'Pressão Narrativa, Condições, Desgaste, Descanso e 0 HP',
    resumo: 'Gestão de desgaste, condições, descansos curtos/longos e Estado Crítico.',
    itens: [
      'Com 4 ou mais marcadores de Desgaste, o personagem sofre -2 em Resistência e não pode realizar ações comuns.',
      'Sob Pressão Narrativa, o Mestre pode endurecer testes, aplicar desgaste automaticamente, bloquear descansos ou agravar falhas.',
      'Condições como Ferido, Exausto, Aterrorizado, Contaminado e Corrompido impõem efeitos narrativos/mecânicos até serem tratadas ou removidas.',
      'Descanso Curto (até 2 entre descansos longos): recupera metade dos PV e PM perdidos, remove 1 marcador de desgaste e estabiliza condições/ferimentos leves.',
      'Descanso Longo: recupera todos os PV e PM, remove todos os marcadores de desgaste e pode remover condições com justificativa narrativa em local seguro.',
      'Ao chegar a 0 HP, o personagem entra em Estado Crítico (inconsciente): rola Resistência no início do turno (ou a cada minuto fora de combate) — 3 sucessos estabilizam com 1 PV e 3 falhas resultam em morte.',
    ],
  },
  {
    id: 'magias-circulos-salvas',
    categoria: 'MANA',
    titulo: 'Mana (PM), Círculos, Salvas e Aprimoramentos',
    resumo: 'Tipos de magia, progressão de círculos por classe, salvas e aprimoramento.',
    itens: [
      'Grupos de magia: Arcana (Mago, Feiticeiro e Bardo em lista reduzida), Divina (Clérigo) e Natureza (Xamã).',
      'Liberação de círculos por nível de classe: Mago (1, 5, 9, 13, 17), Feiticeiro/Clérigo/Xamã (1, 6, 11, 16) e Bardo (2, 8, 14).',
      'Custo por círculo: Truque (0 PM), 1º (3 PM), 2º (5 PM), 3º (8 PM), 4º (11 PM) e 5º (15 PM). Truques podem ser usados sem gastar PM.',
      'Quando o atributo de conjuração for 12+, o alvo sofre -2 na salva; com 16+, sofre -4. Dano mágico ignora armadura, salvo encantamento/modificação mágica.',
      'Aprimorar exige pagar o custo de um círculo superior liberado para ganhar +1 dado de dano/cura, +1 alvo ou +2 turnos de duração (ou aprimoramento próprio da magia).',
    ],
  },
  {
    id: 'equipamentos-materiais-pericias',
    categoria: 'EQUIPAMENTOS',
    titulo: 'Materiais, Armaduras, Armas e Perícias (SP)',
    resumo: 'Bônus e durabilidade dos materiais, redução de armadura e compra/uso de perícias.',
    itens: [
      'Materiais influenciam dano direto adicional, durabilidade e resistência: ex. Couro trabalhado (0 dano, 60 dur., 2 res.), Ferro (4, 80, 2), Aço (6, 90, 3), Bronze (8, 70, 3), Prata (9, 90, 3), Prata Sagrada (11, 110, 4), Bronze Fundido (13, 100, 5), Aço Valiriano (15, 100, 4), Vidro Dracônico (15, 110, 0), Mithril (2, 150, 15) e Cristal Mágico (20 mágico, 40, 0).',
      'Redução de dano por tipo de armadura: Tecido (1), Couro (2), Leve (3), Média (5) e Pesada (8), somando-se ao material.',
      'Personagens começam com 6 SP e ganham +2 SP por nível (mais bônus de classe/habilidades). Para usar uma perícia, é preciso cumprir requisitos, ter PM suficiente e passar no teste exigido.',
    ],
  },
  {
    id: 'racas-classes-xp',
    categoria: 'PROGRESSAO',
    titulo: 'Raças, Classes, Multiclasse e Progressão de XP',
    resumo: 'Bônus raciais, linhas de frente vs. conjuradores, tokens nos níveis 6 e 12 e XP.',
    itens: [
      'Raças jogáveis: Humano (+2 em quaisquer atributos, 2 habilidades), Elfo (+3 distribuídos em Magia/Inteligência/Destreza, 2 habilidades), Anão (+1 Força, +1 Resistência, +1 Carisma, 2 habilidades), Meio-Elfo (+2 entre Força/Destreza/Magia/Inteligência, 3 habilidades), Halfling (+1 Fé, +1 Carisma, 3 habilidades) e Feral (+1 Percepção, +1 Magia ou Mira, 1 traço animal + 1 habilidade).',
      'Linha de frente (Guerreiro, Defensor, Arqueiro, Assassino, Ladino e Feiticeiro de combate) ganha +1 Vitalidade por nível; Conjuradores (Mago, Clérigo, Xamã, Bardo e Feiticeiro conjurador) ganham +1 Vitalidade em níveis pares e +1 Mana em níveis ímpares.',
      'Nos níveis 6 e 12 há opção de token de troca de classe (uma mudança por personagem, com justificativa narrativa e aprovação do Mestre); manter-se na classe libera os níveis mais altos (13 a 20).',
      'Na mesa, cada 10 XP avança um nível e mantém eventual sobra para o próximo nível.',
    ],
  },
]

const CATEGORIAS = [
  { id: 'TODAS', label: 'Todas' },
  { id: 'COMBATE', label: 'Combate' },
  { id: 'TESTES', label: 'Testes & 3d8' },
  { id: 'MANA', label: 'Magias & PM' },
  { id: 'SOBREVIVENCIA', label: 'Desgaste & HP' },
  { id: 'EQUIPAMENTOS', label: 'Itens & Perícias' },
  { id: 'PROGRESSAO', label: 'Raças, Classes & XP' },
]

function iconeCategoria(cat) {
  if (cat === 'COMBATE') return <Swords className="w-4 h-4 text-amber-400 shrink-0" />
  if (cat === 'MANA') return <Sparkles className="w-4 h-4 text-sky-400 shrink-0" />
  if (cat === 'SOBREVIVENCIA') return <Flame className="w-4 h-4 text-orange-400 shrink-0" />
  if (cat === 'EQUIPAMENTOS') return <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
  if (cat === 'PROGRESSAO') return <Users className="w-4 h-4 text-rose-400 shrink-0" />
  if (cat === 'TESTES') return <Dices className="w-4 h-4 text-purple-400 shrink-0" />
  return <TrendingUp className="w-4 h-4 text-amber-300 shrink-0" />
}

export default function ManualRegras({ aoFechar }) {
  const [busca, setBusca] = useState('')
  const [categoriaAtiva, setCategoriaAtiva] = useState('TODAS')

  const topicosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    return TOPICOS_REGRAS.filter((topico) => {
      const bateCat = categoriaAtiva === 'TODAS' || topico.categoria === categoriaAtiva
      if (!bateCat) return false
      if (!termo) return true

      const noTitulo = topico.titulo.toLowerCase().includes(termo)
      const noResumo = topico.resumo.toLowerCase().includes(termo)
      const nosItens = topico.itens.some((i) => i.toLowerCase().includes(termo))
      return noTitulo || noResumo || nosItens
    })
  }, [busca, categoriaAtiva])

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 z-50">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[88vh] flex flex-col p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-bold text-amber-400 text-base">
                Manual de Regras — Conto dos Seis (v 1.1)
              </h2>
              <p className="text-[11px] text-slate-400">
                Consulta rápida de mecânicas durante a sessão e simulação de combate
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={aoFechar}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            title="Fechar manual"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Buscar regra (ex: 3d8, iniciativa, reação, descanso, salva, mithril, SP)..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIAS.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoriaAtiva(cat.id)}
                className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition ${
                  categoriaAtiva === cat.id
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-y-auto space-y-3 pr-1 flex-1">
          {topicosFiltrados.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-8">
              Nenhuma regra encontrada para &ldquo;{busca}&rdquo;.
            </p>
          ) : (
            topicosFiltrados.map((topico) => (
              <article
                key={topico.id}
                className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2"
              >
                <div className="flex items-start gap-2">
                  {iconeCategoria(topico.categoria)}
                  <div>
                    <h3 className="text-sm font-bold text-slate-100">{topico.titulo}</h3>
                    <p className="text-xs text-amber-200/80">{topico.resumo}</p>
                  </div>
                </div>
                <ul className="list-disc list-inside space-y-1 text-xs text-slate-300 pl-1">
                  {topico.itens.map((item, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
