import { useState } from 'react'
import { supabase } from './supabaseClient'
import { Dices, X, Keyboard, Sparkles, Skull, RotateCcw, ArrowUpDown, Users } from 'lucide-react'

const ATRIBUTOS = [
  { key: 'forca', label: 'Força' },
  { key: 'destreza', label: 'Destreza' },
  { key: 'habilidade', label: 'Habilidade' },
  { key: 'vitalidade', label: 'Vitalidade', fixo: true },
  { key: 'resistencia', label: 'Resistência' },
  { key: 'inteligencia', label: 'Inteligência' },
  { key: 'percepcao', label: 'Percepção' },
  { key: 'mira', label: 'Mira' },
  { key: 'mana', label: 'Mana', fixo: true },
  { key: 'magia', label: 'Magia' },
  { key: 'fe', label: 'Fé' },
  { key: 'carisma', label: 'Carisma' },
]

const RACAS = ['Humano', 'Elfo', 'Anão', 'Meio-Elfo', 'Halfling', 'Feral']
const CLASSES = [
  'Guerreiro', 'Defensor', 'Ladino', 'Assassino', 'Clérigo',
  'Arqueiro', 'Mago', 'Feiticeiro', 'Bardo', 'Xamã'
]

// Regra do Conto dos Seis: 3d8, soma os 2 maiores e subtrai o menor (mínimo 6)
function rolarUmAtributo3d8() {
  let resultado = 0
  while (resultado < 6) {
    const dados = [
      Math.floor(Math.random() * 8) + 1,
      Math.floor(Math.random() * 8) + 1,
      Math.floor(Math.random() * 8) + 1,
    ].sort((a, b) => a - b)
    resultado = dados[2] + dados[1] - dados[0]
  }
  return resultado
}

const VALORES_INICIAIS = {
  forca: 8, destreza: 8, habilidade: 8, vitalidade: 8,
  resistencia: 8, inteligencia: 8, percepcao: 8, mira: 8,
  mana: 8, magia: 8, fe: 8, carisma: 8,
}

const VALORES_CRIATURA = {
  forca: 9, destreza: 9, habilidade: 9, vitalidade: 9,
  resistencia: 9, inteligencia: 9, percepcao: 9, mira: 9,
  mana: 9, magia: 9, fe: 9, carisma: 9,
}

const VALORES_MINION = {
  forca: 6, destreza: 6, habilidade: 6, vitalidade: 6,
  resistencia: 6, inteligencia: 6, percepcao: 6, mira: 6,
  mana: 6, magia: 6, fe: 6, carisma: 6,
}

function ordenarPool(pool, ordem) {
  if (ordem === 'CRESCENTE') {
    return [...pool].sort((a, b) => a.valor - b.valor || a.id - b.id)
  }
  if (ordem === 'DECRESCENTE') {
    return [...pool].sort((a, b) => b.valor - a.valor || a.id - b.id)
  }
  return [...pool].sort((a, b) => a.id - b.id)
}

export default function AssistenteCriacao({ ehMestre, aoFechar, aoSalvar }) {
  const [nome, setNome] = useState('')
  const [tipo, setTipo] = useState('JOGADOR')
  const [raca, setRaca] = useState('Humano')
  const [classe, setClasse] = useState('Guerreiro')
  const [modoManual, setModoManual] = useState(false)

  // Estado do Modo Automático (Pool de 12 rolagens para distribuir)
  const [poolRolagens, setPoolRolagens] = useState([]) // [{ id, valor, usadoEm }]
  const [rolagemSelecionada, setRolagemSelecionada] = useState(null)
  const [ordemRolagens, setOrdemRolagens] = useState('ALEATORIO') // 'ALEATORIO' | 'CRESCENTE' | 'DECRESCENTE'

  // Estado do Modo Manual / Criatura / Minion
  const [valoresManuais, setValoresManuais] = useState(VALORES_INICIAIS)
  const [salvando, setSalvando] = useState(false)

  const tipoFinal = ehMestre ? tipo : 'JOGADOR'
  const ehCriatura = tipoFinal === 'CRIATURA'
  const ehMinion = tipoFinal === 'MINION'
  const ehTipoEspecialSemFichaPadrao = ehCriatura || ehMinion
  const poolExibido = ordenarPool(poolRolagens, ordemRolagens)

  // --- MODO AUTOMÁTICO (3d8 + DISTRIBUIÇÃO) ---
  function rolarPool3d8() {
    const novas = Array.from({ length: 12 }, (_, idx) => ({
      id: idx,
      valor: rolarUmAtributo3d8(),
      usadoEm: null,
    }))
    setPoolRolagens(novas)
    setRolagemSelecionada(null)
  }

  function alternarOrdemRolagens() {
    setOrdemRolagens((atual) =>
      atual === 'ALEATORIO'
        ? 'CRESCENTE'
        : atual === 'CRESCENTE'
        ? 'DECRESCENTE'
        : 'ALEATORIO'
    )
  }

  function atribuirDoPool(attrKey) {
    if (rolagemSelecionada === null) return
    setPoolRolagens((prev) =>
      prev.map((item) => {
        if (item.id === rolagemSelecionada) return { ...item, usadoEm: attrKey }
        if (item.usadoEm === attrKey) return { ...item, usadoEm: null }
        return item
      })
    )
    setRolagemSelecionada(null)
  }

  function limparAtributoDoPool(attrKey) {
    setPoolRolagens((prev) =>
      prev.map((item) => (item.usadoEm === attrKey ? { ...item, usadoEm: null } : item))
    )
  }

  function valorNoPool(attrKey) {
    const encontrado = poolRolagens.find((item) => item.usadoEm === attrKey)
    return encontrado ? encontrado.valor : null
  }

  // --- MODO MANUAL / CRIATURA / MINION ---
  function alterarManual(key, valorTexto, fixo) {
    if (valorTexto === '') {
      setValoresManuais((prev) => ({ ...prev, [key]: '' }))
      return
    }

    let num = parseInt(valorTexto, 10)
    if (Number.isNaN(num)) return

    if (!ehTipoEspecialSemFichaPadrao && !fixo && num > 18) num = 18
    if (num < 0) num = 0

    setValoresManuais((prev) => ({ ...prev, [key]: num }))
  }

  // --- SALVAR FICHA ---
  async function salvarFicha(e) {
    e.preventDefault()
    if (!nome.trim()) return alert('Digite um nome para a ficha.')

    let atributosFinais = {}
    ATRIBUTOS.forEach(({ key }) => {
      atributosFinais[key] = Number(valoresManuais[key]) || 0
    })

    if (!ehTipoEspecialSemFichaPadrao && !modoManual) {
      const faltam = ATRIBUTOS.filter(({ key }) => valorNoPool(key) === null)
      if (faltam.length > 0) {
        return alert(`Distribua todas as 12 rolagens antes de salvar (faltam ${faltam.length}).`)
      }
      atributosFinais = {}
      ATRIBUTOS.forEach(({ key }) => {
        atributosFinais[key] = valorNoPool(key)
      })
    }

    setSalvando(true)
    const hpMax = Math.max(1, (Number(atributosFinais.vitalidade) || 1) * 5)
    const pmMax = Math.max(0, (Number(atributosFinais.mana) || 0) * 5)

    const racaFinal = ehCriatura ? 'Criatura' : ehMinion ? 'Minion' : raca
    const classeFinal = ehCriatura ? 'Monstro' : ehMinion ? 'Grupo de Lacaios' : classe

    const novaFicha = {
      nome: nome.trim(),
      tipo: tipoFinal,
      oculta: ehTipoEspecialSemFichaPadrao,
      raca: racaFinal,
      classe: classeFinal,
      nivel: 1,
      hp_max: hpMax,
      hp_atual: hpMax,
      pm_max: pmMax,
      pm_atual: pmMax,
      sp_disponivel: ehTipoEspecialSemFichaPadrao ? 0 : 6,
      ...atributosFinais,
    }

    const { error } = await supabase.from('fichas').insert([novaFicha])
    setSalvando(false)

    if (error) {
      alert('Erro ao criar ficha: ' + error.message)
      return
    }

    aoSalvar()
  }

  const labelOrdem =
    ordemRolagens === 'ALEATORIO'
      ? 'Aleatório'
      : ordemRolagens === 'CRESCENTE'
      ? 'Crescente'
      : 'Decrescente'

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 z-50">
      <form
        onSubmit={salvarFicha}
        className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col p-4 space-y-4 overflow-y-auto"
      >
        {/* Cabeçalho */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="font-bold text-amber-400 flex items-center gap-2">
            {ehCriatura ? (
              <Skull className="w-5 h-5" />
            ) : ehMinion ? (
              <Users className="w-5 h-5" />
            ) : (
              <Sparkles className="w-5 h-5" />
            )}
            {ehCriatura
              ? 'Criar Criatura / Monstro'
              : ehMinion
              ? 'Criar Modelo de Minion (Grupo)'
              : 'Assistente de Criação'}
          </h2>
          <button type="button" onClick={aoFechar} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nome e Tipo */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className={ehMestre ? 'sm:col-span-2' : 'sm:col-span-3'}>
            <label className="text-xs text-slate-400 block mb-1">Nome</label>
            <input
              type="text"
              required
              placeholder={
                ehCriatura
                  ? 'Ex: Goblin Guerreiro, Dragão...'
                  : ehMinion
                  ? 'Ex: Cultista Fraco, Goblin Lacaio...'
                  : 'Nome do personagem...'
              }
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-amber-400 focus:outline-none"
            />
          </div>

          {ehMestre && (
            <div>
              <label className="text-xs text-slate-400 block mb-1">Tipo</label>
              <select
                value={tipo}
                onChange={(e) => {
                  const novoTipo = e.target.value
                  setTipo(novoTipo)
                  if (novoTipo === 'CRIATURA') {
                    setValoresManuais(VALORES_CRIATURA)
                  } else if (novoTipo === 'MINION') {
                    setValoresManuais(VALORES_MINION)
                  } else {
                    setValoresManuais(VALORES_INICIAIS)
                  }
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              >
                <option value="JOGADOR">Jogador</option>
                <option value="NPC">NPC</option>
                <option value="CRIATURA">Criatura / Monstro</option>
                <option value="MINION">Minion (Grupo)</option>
              </select>
            </div>
          )}
        </div>

        {ehMinion && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-2.5 text-xs text-amber-200">
            <strong>Modo Grupo (Minion):</strong> Crie o modelo base uma única vez. No Escudo do Mestre, você poderá adicionar várias unidades desse mesmo grupo (ex.: 3x, 5x) e ajustar a quantidade restante durante o combate.
          </div>
        )}

        {/* Raça e Classe (Ocultos para Criaturas e Minions) */}
        {!ehTipoEspecialSemFichaPadrao && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Raça</label>
              <select
                value={raca}
                onChange={(e) => setRaca(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              >
                {RACAS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Classe</label>
              <select
                value={classe}
                onChange={(e) => setClasse(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              >
                {CLASSES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Seletor de Modo (Automático vs Manual) */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              {ehCriatura
                ? 'Atributos Livres (Sem limites)'
                : ehMinion
                ? 'Atributos por Unidade do Grupo'
                : 'Atributos'}
            </span>

            {!ehTipoEspecialSemFichaPadrao && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setModoManual(false)}
                  className={`text-xs px-2.5 py-1.5 rounded-lg font-semibold flex items-center gap-1 ${!modoManual ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                    }`}
                >
                  <Dices className="w-3.5 h-3.5" /> Automático (3d8)
                </button>
                <button
                  type="button"
                  onClick={() => setModoManual(true)}
                  className={`text-xs px-2.5 py-1.5 rounded-lg font-semibold flex items-center gap-1 ${modoManual ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                    }`}
                >
                  <Keyboard className="w-3.5 h-3.5" /> Manual (Físico)
                </button>
              </div>
            )}
          </div>

          {/* MODO AUTOMÁTICO (POOL DE 12 ROLAGENS 3d8 PARA DISTRIBUIR) */}
          {!ehTipoEspecialSemFichaPadrao && !modoManual ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={rolarPool3d8}
                className="w-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-bold text-xs py-2 rounded-xl flex items-center justify-center gap-2"
              >
                <Dices className="w-4 h-4" />
                {poolRolagens.length === 0 ? 'Rolar 12 Atributos (3d8)' : 'Rolar Novamente (3d8)'}
              </button>

              {poolRolagens.length > 0 && (
                <>
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <p className="text-[11px] text-slate-400">
                        1. Clique em um número abaixo e depois clique no atributo onde deseja colocá-lo:
                      </p>
                      <button
                        type="button"
                        onClick={alternarOrdemRolagens}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 font-semibold flex items-center gap-1 transition"
                        title="Alternar ordenação: Aleatório, Crescente ou Decrescente"
                      >
                        <ArrowUpDown className="w-3 h-3" /> Ordem: {labelOrdem}
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {poolExibido.map((item) => {
                        const selecionado = rolagemSelecionada === item.id
                        const usado = item.usadoEm !== null
                        return (
                          <button
                            key={item.id}
                            type="button"
                            disabled={usado}
                            onClick={() => setRolagemSelecionada(selecionado ? null : item.id)}
                            className={`w-10 h-10 rounded-lg font-bold text-sm border transition ${usado
                              ? 'bg-slate-900 border-slate-800 text-slate-600 line-through cursor-not-allowed'
                              : selecionado
                                ? 'bg-amber-500 border-amber-300 text-slate-950 scale-105'
                                : 'bg-slate-900 border-slate-700 text-amber-300 hover:border-amber-400'
                              }`}
                          >
                            {item.valor}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Grade para receber os valores do Pool */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {ATRIBUTOS.map(({ key, label, fixo }) => {
                      const val = valorNoPool(key)
                      return (
                        <div
                          key={key}
                          onClick={() => (rolagemSelecionada !== null ? atribuirDoPool(key) : null)}
                          className={`bg-slate-950 border rounded-xl p-2.5 flex flex-col items-center gap-1 transition ${rolagemSelecionada !== null
                            ? 'border-amber-500/60 cursor-pointer hover:bg-amber-500/10'
                            : 'border-slate-800'
                            }`}
                        >
                          <span className="text-[11px] text-slate-400 font-semibold">{label}</span>
                          <div className="flex items-center gap-1">
                            <span className={`text-lg font-bold ${val !== null ? 'text-slate-100' : 'text-slate-600'}`}>
                              {val !== null ? val : '—'}
                            </span>
                            {val !== null && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  limparAtributoDoPool(key)
                                }}
                                className="text-slate-500 hover:text-rose-400"
                                title="Devolver número ao pool"
                              >
                                <RotateCcw className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                          {fixo && val !== null && (
                            <span className="text-[10px] text-slate-500">
                              {key === 'vitalidade' ? `HP: ${val * 5}` : `PM: ${val * 5}`}
                            </span>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </>
              )}
            </div>
          ) : (
            /* MODO MANUAL OU CRIATURA / MINION (DIGITAÇÃO DIRETA) */
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {ATRIBUTOS.map(({ key, label, fixo }) => (
                <div key={key} className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 flex flex-col items-center gap-1">
                  <span className="text-[11px] text-slate-400 font-semibold">{label}</span>
                  <input
                    type="number"
                    min={ehTipoEspecialSemFichaPadrao ? 0 : 1}
                    max={ehTipoEspecialSemFichaPadrao || fixo ? undefined : 18}
                    value={valoresManuais[key]}
                    onChange={(e) => alterarManual(key, e.target.value, fixo)}
                    className="w-16 bg-slate-900 border border-slate-700 rounded-lg py-1 text-center font-bold text-slate-100 focus:border-amber-400 focus:outline-none"
                  />
                  {fixo && (
                    <span className="text-[10px] text-slate-500">
                      {key === 'vitalidade'
                        ? `HP: ${(Number(valoresManuais[key]) || 0) * 5}`
                        : `PM: ${(Number(valoresManuais[key]) || 0) * 5}`}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Rodapé */}
        <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={aoFechar}
            className="text-xs bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={salvando}
            className="text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-5 py-2 rounded-lg disabled:opacity-50"
          >
            {salvando ? 'Salvando...' : 'Criar Ficha'}
          </button>
        </div>
      </form>
    </div>
  )
}