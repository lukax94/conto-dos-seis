import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import {
  Skull, Swords, ShieldAlert, ListOrdered, Plus, Trash2,
  CheckSquare, Square, Sparkles, Save
} from 'lucide-react'

const TEMPLATE_KERBERUS = {
  subtitulo: 'INFECTADO ABERRANTE ELITE',
  descricao:
    'Fera de três cabeças do tamanho de uma carroça, coberta de espinhos e escorrendo piche. Cada cabeça age uma vez por rodada. Ele não esquiva nem bloqueia: todo ataque que passa causa dano.',
  atributosDestaque: ['forca', 'destreza', 'resistencia', 'inteligencia', 'percepcao'],
  partes: [
    {
      id: 'lampreia',
      nome: 'Lampreia (A boca redonda com espinhos)',
      hpAtual: 40,
      hpMax: 40,
      morta: false,
      recargaSlots: [false, false],
      regra: 'Acertar uma cabeça: -2 no atributo de ataque. Cabeça morta: as outras ganham +2 no atributo de ataque.',
    },
    {
      id: 'mandibula',
      nome: 'Mandíbula (A cabeça alta do centro)',
      hpAtual: 40,
      hpMax: 40,
      morta: false,
      recargaSlots: [],
      regra: 'Foca quem estiver mais à frente. Dano nas cabeças também sai do PV do corpo.',
    },
    {
      id: 'tentaculo',
      nome: 'Tentáculo (A do pescoço longo)',
      hpAtual: 40,
      hpMax: 40,
      morta: false,
      recargaSlots: [],
      regra: 'Atraído pela luz: sempre mira quem curou na rodada anterior.',
    },
  ],
  acoes: [
    {
      id: 'mordida-ventosa',
      nome: 'Mordida Ventosa',
      origem: 'Lampreia',
      alcance: 'Corpo a corpo',
      dano: '2d10+8',
      efeito: 'Metade do dano causado cura o Kerberus.',
    },
    {
      id: 'vomito-lodo',
      nome: 'Vômito de Lodo',
      origem: 'Lampreia (no lugar da mordida)',
      alcance: 'Até 8 casas • Raio de 2 casas',
      dano: '3d8+4',
      efeito: 'Salva de Destreza: metade. A área vira poça de piche (terreno difícil). Requer 2 rodadas de recarga.',
    },
    {
      id: 'mordida-esmagadora',
      nome: 'Mordida Esmagadora',
      origem: 'Mandíbula',
      alcance: 'Alcance 2 casas',
      dano: '3d8+10',
      efeito: 'Golpe mais forte (média 23). Foca quem estiver mais à frente.',
    },
    {
      id: 'cuspe-piche',
      nome: 'Cuspe de Piche',
      origem: 'Tentáculo',
      alcance: 'Até 8 casas',
      dano: '2d8+4',
      efeito: 'Salva de Destreza: metade. Quem falhar fica Coberto de piche.',
    },
  ],
  tracos: [
    {
      id: 'cauda',
      nome: 'Cauda (reação)',
      gatilho: 'Reação',
      descricao: 'Quem atacar pelas costas sofre 1d10+4.',
    },
    {
      id: 'tres-mentes',
      nome: 'Três mentes',
      gatilho: 'Controle mental',
      descricao: 'Magias de controle afetam só uma cabeça, que perde a ação dela.',
    },
    {
      id: 'banho-piche',
      nome: 'Banho de piche',
      gatilho: 'Início do turno',
      descricao: 'Se começar o turno sobre uma poça, recupera 8 PV.',
    },
    {
      id: 'fraqueza-fogo',
      nome: 'Fraqueza a fogo',
      gatilho: 'Dano de fogo',
      descricao: 'Dano de fogo causa +5 e destrói a poça onde ele estiver.',
    },
    {
      id: 'frenesi',
      nome: 'Frenesi (≤ 105 PV)',
      gatilho: '≤ 105 PV',
      descricao: 'Quem começar o turno colado nele sofre 1d6.',
    },
    {
      id: 'nao-morto-vivo',
      nome: 'Não é morto-vivo simples',
      gatilho: 'Banir o Sobrenatural',
      descricao: 'Banir o Sobrenatural causa dano, mas não destrói nem faz fugir.',
    },
    {
      id: 'explosao-final',
      nome: 'Explosão final',
      gatilho: 'Ao morrer',
      descricao: 'Ao morrer, 2d10 num raio de 3 casas. Salva de Destreza: metade.',
    },
    {
      id: 'coberto-piche',
      nome: 'Condição: Coberto de piche',
      gatilho: 'Condição',
      descricao:
        '-2 no atributo de Destreza. Curas recebidas valem metade. Não conjura magias arcanas nem divinas (boca coberta). Termina quando a vítima ou um aliado colado nela gasta uma ação para limpar.',
    },
  ],
  ordemRodada: [
    'Início do turno: poça (+8 PV) e Frenesi (1d6).',
    'Tentáculo cospe em quem curou.',
    'Lampreia morde ou vomita, se a recarga deixar.',
    'Mandíbula morde o mais próximo.',
  ],
}

const ESTRUTURA_VAZIA = {
  subtitulo: '',
  descricao: '',
  atributosDestaque: ['forca', 'destreza', 'resistencia', 'percepcao'],
  partes: [],
  acoes: [],
  tracos: [],
  ordemRodada: [],
}

function normalizarDados(raw) {
  if (!raw || typeof raw !== 'object') return { ...ESTRUTURA_VAZIA }
  return {
    subtitulo: raw.subtitulo ?? '',
    descricao: raw.descricao ?? '',
    atributosDestaque: Array.isArray(raw.atributosDestaque)
      ? raw.atributosDestaque
      : ['forca', 'destreza', 'resistencia', 'percepcao'],
    partes: Array.isArray(raw.partes) ? raw.partes : [],
    acoes: Array.isArray(raw.acoes) ? raw.acoes : [],
    tracos: Array.isArray(raw.tracos) ? raw.tracos : [],
    ordemRodada: Array.isArray(raw.ordemRodada) ? raw.ordemRodada : [],
  }
}

export default function FichaCriaturaDetalhes({ ficha, onAtualizarDetalhes }) {
  const [aba, setAba] = useState('PARTES') // 'PARTES' | 'ACOES' | 'TRACOS' | 'RODADA'
  const [dados, setDados] = useState(() => normalizarDados(ficha.detalhes_criatura))
  const [salvando, setSalvando] = useState(false)

  // Formulários rápidos para adicionar itens dinamicamente
  const [novaParteNome, setNovaParteNome] = useState('')
  const [novaParteHp, setNovaParteHp] = useState(30)
  const [novaParteRegra, setNovaParteRegra] = useState('')

  const [novaAcaoNome, setNovaAcaoNome] = useState('')
  const [novaAcaoAlcance, setNovaAcaoAlcance] = useState('Corpo a corpo')
  const [novaAcaoDano, setNovaAcaoDano] = useState('')
  const [novaAcaoEfeito, setNovaAcaoEfeito] = useState('')

  const [novoTracoNome, setNovoTracoNome] = useState('')
  const [novoTracoGatilho, setNovoTracoGatilho] = useState('')
  const [novoTracoDesc, setNovoTracoDesc] = useState('')

  const [novoPassoRodada, setNovoPassoRodada] = useState('')

  useEffect(() => {
    setDados(normalizarDados(ficha.detalhes_criatura))
  }, [ficha.id, ficha.detalhes_criatura])

  async function persistir(proximoEstado) {
    setDados(proximoEstado)
    onAtualizarDetalhes?.(proximoEstado)
    setSalvando(true)
    const { error } = await supabase
      .from('fichas')
      .update({ detalhes_criatura: proximoEstado })
      .eq('id', ficha.id)
    setSalvando(false)
    if (error) {
      console.warn('Não foi possível salvar detalhes_criatura no Supabase:', error.message)
    }
  }

  function aplicarTemplateKerberus() {
    persistir({
      ...TEMPLATE_KERBERUS,
      atributosDestaque: dados.atributosDestaque,
    })
  }

  function adicionarParte(e) {
    e.preventDefault()
    if (!novaParteNome.trim()) return
    const hpNum = Math.max(0, Number(novaParteHp) || 0)
    const parte = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      nome: novaParteNome.trim(),
      hpAtual: hpNum,
      hpMax: hpNum,
      morta: false,
      recargaSlots: [],
      regra: novaParteRegra.trim(),
    }
    persistir({ ...dados, partes: [...dados.partes, parte] })
    setNovaParteNome('')
    setNovaParteRegra('')
  }

  function alterarHpParte(parteId, delta) {
    const partes = dados.partes.map((p) => {
      if (p.id !== parteId) return p
      const hpAtual = Math.max(0, (p.hpAtual ?? 0) + delta)
      return { ...p, hpAtual, morta: hpAtual === 0 ? true : p.morta }
    })
    persistir({ ...dados, partes })
  }

  function alternarMortaParte(parteId) {
    const partes = dados.partes.map((p) =>
      p.id === parteId ? { ...p, morta: !p.morta } : p
    )
    persistir({ ...dados, partes })
  }

  function alternarSlotRecarga(parteId, slotIdx) {
    const partes = dados.partes.map((p) => {
      if (p.id !== parteId) return p
      const slots = Array.isArray(p.recargaSlots) ? [...p.recargaSlots] : []
      slots[slotIdx] = !slots[slotIdx]
      return { ...p, recargaSlots: slots }
    })
    persistir({ ...dados, partes })
  }

  function removerParte(parteId) {
    persistir({ ...dados, partes: dados.partes.filter((p) => p.id !== parteId) })
  }

  function adicionarAcao(e) {
    e.preventDefault()
    if (!novaAcaoNome.trim()) return
    const acao = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      nome: novaAcaoNome.trim(),
      origem: '',
      alcance: novaAcaoAlcance.trim() || 'Corpo a corpo',
      dano: novaAcaoDano.trim(),
      efeito: novaAcaoEfeito.trim(),
    }
    persistir({ ...dados, acoes: [...dados.acoes, acao] })
    setNovaAcaoNome('')
    setNovaAcaoDano('')
    setNovaAcaoEfeito('')
  }

  function removerAcao(acaoId) {
    persistir({ ...dados, acoes: dados.acoes.filter((a) => a.id !== acaoId) })
  }

  function adicionarTraco(e) {
    e.preventDefault()
    if (!novoTracoNome.trim() || !novoTracoDesc.trim()) return
    const traco = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      nome: novoTracoNome.trim(),
      gatilho: novoTracoGatilho.trim(),
      descricao: novoTracoDesc.trim(),
    }
    persistir({ ...dados, tracos: [...dados.tracos, traco] })
    setNovoTracoNome('')
    setNovoTracoGatilho('')
    setNovoTracoDesc('')
  }

  function removerTraco(tracoId) {
    persistir({ ...dados, tracos: dados.tracos.filter((t) => t.id !== tracoId) })
  }

  function adicionarPassoRodada(e) {
    e.preventDefault()
    if (!novoPassoRodada.trim()) return
    persistir({
      ...dados,
      ordemRodada: [...dados.ordemRodada, novoPassoRodada.trim()],
    })
    setNovoPassoRodada('')
  }

  function removerPassoRodada(idx) {
    persistir({
      ...dados,
      ordemRodada: dados.ordemRodada.filter((_, i) => i !== idx),
    })
  }

  return (
    <div className="space-y-4">
      {/* Cabeçalho Tático da Criatura */}
      <div className="bg-slate-900 border border-amber-500/30 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Skull className="w-5 h-5 text-amber-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Ficha Dinâmica de Criatura
            </span>
            {salvando && (
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Save className="w-3 h-3 animate-pulse" /> Salvando...
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={aplicarTemplateKerberus}
            className="text-xs bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5"
            title="Preencher com o modelo do Kerberus como exemplo"
          >
            <Sparkles className="w-3.5 h-3.5" /> Carregar Modelo Kerberus
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label className="text-[11px] text-slate-400 block mb-1">Categoria / Título</label>
            <input
              type="text"
              placeholder="Ex: Infectado Aberrante Elite"
              value={dados.subtitulo}
              onChange={(e) => setDados((prev) => ({ ...prev, subtitulo: e.target.value }))}
              onBlur={(e) => persistir({ ...dados, subtitulo: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-[11px] text-slate-400 block mb-1">Comportamento & Regras Gerais</label>
            <textarea
              rows={2}
              placeholder="Aparência, ritmo de ações, imunidades ou regras únicas da criatura..."
              value={dados.descricao}
              onChange={(e) => setDados((prev) => ({ ...prev, descricao: e.target.value }))}
              onBlur={(e) => persistir({ ...dados, descricao: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs focus:border-amber-400 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Abas Exclusivas de Criatura */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-slate-900 p-1.5 rounded-xl border border-slate-800">
        {[
          { id: 'PARTES', label: `Partes (${dados.partes.length})`, icon: ShieldAlert },
          { id: 'ACOES', label: `Ataques (${dados.acoes.length})`, icon: Swords },
          { id: 'TRACOS', label: `Traços (${dados.tracos.length})`, icon: Skull },
          { id: 'RODADA', label: `Rodada (${dados.ordemRodada.length})`, icon: ListOrdered },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setAba(id)}
            className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              aba === id
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {/* ABA 1: PARTES / SUB-SISTEMAS (EX.: CABEÇAS DO KERBERUS) */}
      {aba === 'PARTES' && (
        <div className="space-y-3">
          <form onSubmit={adicionarParte} className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="text"
                placeholder="Nome da parte (ex: Lampreia)"
                value={novaParteNome}
                onChange={(e) => setNovaParteNome(e.target.value)}
                className="sm:col-span-2 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
              />
              <input
                type="number"
                min="0"
                placeholder="PV da parte"
                value={novaParteHp}
                onChange={(e) => setNovaParteHp(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
              />
              <button
                type="submit"
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg px-3 py-1.5 text-xs flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Parte
              </button>
            </div>
            <input
              type="text"
              placeholder="Efeito ao acertar ou destruir esta parte..."
              value={novaParteRegra}
              onChange={(e) => setNovaParteRegra(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
            />
          </form>

          {dados.partes.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-4 bg-slate-900/50 rounded-xl border border-slate-800">
              Nenhuma parte cadastrada. Adicione cabeças, membros, núcleos ou pontos fracos desta criatura.
            </p>
          ) : (
            <div className="space-y-2">
              {dados.partes.map((parte) => (
                <div
                  key={parte.id}
                  className={`border rounded-xl p-3 text-xs space-y-2 ${
                    parte.morta
                      ? 'bg-red-950/25 border-red-800/70 opacity-75'
                      : 'bg-slate-900 border-slate-800'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => alternarMortaParte(parte.id)}
                        className="text-slate-300 hover:text-amber-400 flex items-center gap-1 font-bold"
                        title="Marcar ou desmarcar parte como morta/destruída"
                      >
                        {parte.morta ? (
                          <CheckSquare className="w-4 h-4 text-red-400" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-500" />
                        )}
                        <span className={parte.morta ? 'line-through text-red-300' : 'text-slate-100'}>
                          {parte.nome}
                        </span>
                      </button>
                      {parte.morta && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-600/80 text-white">
                          MORTA
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-rose-300 font-semibold">
                        PV: {parte.hpAtual}/{parte.hpMax}
                      </span>
                      <button
                        type="button"
                        onClick={() => alterarHpParte(parte.id, -5)}
                        className="px-2 py-0.5 bg-slate-800 hover:bg-rose-900/70 rounded font-bold text-rose-300"
                      >
                        -5
                      </button>
                      <button
                        type="button"
                        onClick={() => alterarHpParte(parte.id, 5)}
                        className="px-2 py-0.5 bg-slate-800 hover:bg-emerald-900/70 rounded font-bold text-emerald-300"
                      >
                        +5
                      </button>
                      <button
                        type="button"
                        onClick={() => removerParte(parte.id)}
                        className="p-1 text-slate-500 hover:text-rose-400"
                        title="Remover parte"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {Array.isArray(parte.recargaSlots) && parte.recargaSlots.length > 0 && (
                    <div className="flex items-center gap-2 text-[11px] text-amber-300">
                      <span>Recarga:</span>
                      {parte.recargaSlots.map((marcado, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => alternarSlotRecarga(parte.id, idx)}
                          className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-700 text-xs"
                        >
                          {marcado ? '☑' : '☐'}
                        </button>
                      ))}
                    </div>
                  )}

                  {parte.regra && (
                    <p className="text-[11px] text-slate-400 leading-relaxed">{parte.regra}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ABA 2: ATAQUES E HABILIDADES */}
      {aba === 'ACOES' && (
        <div className="space-y-3">
          <form onSubmit={adicionarAcao} className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Nome do ataque ou habilidade"
                value={novaAcaoNome}
                onChange={(e) => setNovaAcaoNome(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                placeholder="Alcance / Área (ex: Até 8 casas)"
                value={novaAcaoAlcance}
                onChange={(e) => setNovaAcaoAlcance(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                placeholder="Dano (ex: 3d8+10)"
                value={novaAcaoDano}
                onChange={(e) => setNovaAcaoDano(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Efeito extra, teste de resistência ou recarga..."
                value={novaAcaoEfeito}
                onChange={(e) => setNovaAcaoEfeito(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
              />
              <button
                type="submit"
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg px-3 py-1.5 text-xs flex items-center gap-1 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" /> Add Ataque
              </button>
            </div>
          </form>

          {dados.acoes.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-4 bg-slate-900/50 rounded-xl border border-slate-800">
              Nenhum ataque ou habilidade cadastrada para esta criatura.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {dados.acoes.map((acao) => (
                <div key={acao.id} className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-bold text-amber-300 text-sm">{acao.nome}</span>
                      {acao.origem && (
                        <span className="text-[10px] ml-2 px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                          {acao.origem}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removerAcao(acao.id)}
                      className="text-slate-500 hover:text-rose-400"
                      title="Remover ataque"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2 text-[11px]">
                    {acao.dano && (
                      <span className="font-bold text-rose-300 bg-rose-950/50 border border-rose-800/50 px-2 py-0.5 rounded">
                        Dano: {acao.dano}
                      </span>
                    )}
                    {acao.alcance && (
                      <span className="text-slate-300 bg-slate-950 border border-slate-800 px-2 py-0.5 rounded">
                        {acao.alcance}
                      </span>
                    )}
                  </div>

                  {acao.efeito && (
                    <p className="text-[11px] text-slate-400 leading-relaxed">{acao.efeito}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ABA 3: TRAÇOS, RESISTÊNCIAS E CONDIÇÕES */}
      {aba === 'TRACOS' && (
        <div className="space-y-3">
          <form onSubmit={adicionarTraco} className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Nome do traço ou condição"
                value={novoTracoNome}
                onChange={(e) => setNovoTracoNome(e.target.value)}
                className="sm:col-span-2 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                placeholder="Gatilho (ex: ≤ 105 PV, Reação)"
                value={novoTracoGatilho}
                onChange={(e) => setNovoTracoGatilho(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Descrição da regra ou condição..."
                value={novoTracoDesc}
                onChange={(e) => setNovoTracoDesc(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
              />
              <button
                type="submit"
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg px-3 py-1.5 text-xs flex items-center gap-1 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" /> Add Traço
              </button>
            </div>
          </form>

          {dados.tracos.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-4 bg-slate-900/50 rounded-xl border border-slate-800">
              Nenhum traço ou condição cadastrada.
            </p>
          ) : (
            <div className="space-y-2">
              {dados.tracos.map((traco) => (
                <div key={traco.id} className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-slate-100">{traco.nome}</span>
                      {traco.gatilho && (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold">
                          {traco.gatilho}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removerTraco(traco.id)}
                      className="text-slate-500 hover:text-rose-400"
                      title="Remover traço"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{traco.descricao}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ABA 4: ORDEM DA RODADA */}
      {aba === 'RODADA' && (
        <div className="space-y-3">
          <form onSubmit={adicionarPassoRodada} className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex gap-2">
            <input
              type="text"
              placeholder="Adicionar passo na sequência da rodada..."
              value={novoPassoRodada}
              onChange={(e) => setNovoPassoRodada(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
            />
            <button
              type="submit"
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg px-3 py-1.5 text-xs flex items-center gap-1 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" /> Add Passo
            </button>
          </form>

          {dados.ordemRodada.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-4 bg-slate-900/50 rounded-xl border border-slate-800">
              Nenhuma sequência de rodada cadastrada para esta criatura.
            </p>
          ) : (
            <ol className="space-y-2">
              {dados.ordemRodada.map((passo, idx) => (
                <li
                  key={idx}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold text-amber-400 w-5">{idx + 1}.</span>
                    <span className="text-slate-200">{passo}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removerPassoRodada(idx)}
                    className="text-slate-500 hover:text-rose-400"
                    title="Remover passo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  )
}