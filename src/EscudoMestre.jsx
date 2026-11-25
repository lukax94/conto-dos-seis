import { useState } from 'react'
import { supabase } from './supabaseClient'
import {
  Shield, Heart, Sparkles, Flame, Eye, EyeOff,
  Swords, Dices, SkipForward, Trash2, ExternalLink, Plus
} from 'lucide-react'

export default function EscudoMestre({ fichas, aoAbrirFicha }) {
  const [filtroTipo, setFiltroTipo] = useState('TODOS')

  // Estado do Rastreador de Iniciativa
  const [combate, setCombate] = useState([]) // [{ fichaId, nome, tipo, percepcao, iniciativa }]
  const [turnoIndex, setTurnoIndex] = useState(0)
  const [rodada, setRodada] = useState(1)

  const fichasFiltradas = fichas.filter((f) =>
    filtroTipo === 'TODOS' ? true : f.tipo === filtroTipo
  )

  async function atualizarFicha(id, campos) {
    await supabase.from('fichas').update(campos).eq('id', id)
  }

  function adicionarAoCombate(ficha) {
    if (combate.some((c) => c.fichaId === ficha.id)) return
    const novo = {
      fichaId: ficha.id,
      nome: ficha.nome,
      tipo: ficha.tipo,
      percepcao: ficha.percepcao,
      iniciativa: null,
    }
    setCombate((prev) => [...prev, novo])
  }

  function rolarIniciativaUm(fichaId) {
    const dado = Math.floor(Math.random() * 10) + 1
    setCombate((prev) =>
      ordenarIniciativa(
        prev.map((c) => (c.fichaId === fichaId ? { ...c, iniciativa: dado } : c))
      )
    )
  }

  function rolarIniciativaTodos() {
    setCombate((prev) =>
      ordenarIniciativa(
        prev.map((c) => ({ ...c, iniciativa: Math.floor(Math.random() * 10) + 1 }))
      )
    )
    setTurnoIndex(0)
    setRodada(1)
  }

  function alterarIniciativaManual(fichaId, valor) {
    const num = valor === '' ? null : Number(valor)
    setCombate((prev) =>
      ordenarIniciativa(
        prev.map((c) => (c.fichaId === fichaId ? { ...c, iniciativa: num } : c))
      )
    )
  }

  // Regra do Conto dos Seis: menor valor age primeiro
  function ordenarIniciativa(lista) {
    return [...lista].sort((a, b) => {
      if (a.iniciativa === null) return 1
      if (b.iniciativa === null) return -1
      return a.iniciativa - b.iniciativa
    })
  }

  function proximoTurno() {
    if (combate.length === 0) return
    if (turnoIndex + 1 >= combate.length) {
      setTurnoIndex(0)
      setRodada((r) => r + 1)
    } else {
      setTurnoIndex((t) => t + 1)
    }
  }

  function removerDoCombate(fichaId) {
    setCombate((prev) => prev.filter((c) => c.fichaId !== fichaId))
    setTurnoIndex(0)
  }

  return (
    <div className="space-y-6">
      {/* RASTREADOR DE INICIATIVA */}
      <section className="bg-slate-900 border border-amber-500/30 rounded-2xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Swords className="w-5 h-5 text-amber-400" />
            <h2 className="font-bold text-amber-400">Rastreador de Iniciativa</h2>
            {combate.length > 0 && (
              <span className="text-xs bg-slate-800 px-2 py-0.5 rounded-full text-slate-300">
                Rodada {rodada}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={rolarIniciativaTodos}
              disabled={combate.length === 0}
              className="text-xs bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1"
            >
              <Dices className="w-3.5 h-3.5" /> Rolar Todos (1d10)
            </button>
            <button
              onClick={proximoTurno}
              disabled={combate.length === 0}
              className="text-xs bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1"
            >
              <SkipForward className="w-3.5 h-3.5" /> Próximo Turno
            </button>
            {combate.length > 0 && (
              <button
                onClick={() => { setCombate([]); setTurnoIndex(0); setRodada(1) }}
                className="text-xs bg-slate-800 hover:bg-rose-900/60 text-slate-300 px-2.5 py-1.5 rounded-lg"
                title="Limpar combate"
              >
                Limpar
              </button>
            )}
          </div>
        </div>

        {combate.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-3">
            Clique em <strong>"+ Combate"</strong> nos cards abaixo para adicionar jogadores, NPCs ou criaturas. (Menor valor de Percepção age primeiro).
          </p>
        ) : (
          <div className="space-y-2">
            {combate.map((c, idx) => {
              const ehTurnoAtual = idx === turnoIndex
              const empatado =
                c.iniciativa !== null &&
                combate.filter((outro) => outro.iniciativa === c.iniciativa).length > 1

              return (
                <div
                  key={c.fichaId}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs transition ${
                    ehTurnoAtual
                      ? 'bg-amber-500/15 border-amber-400'
                      : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold text-slate-500 w-4">{idx + 1}º</span>
                    <div>
                      <span className="font-bold text-slate-100">{c.nome}</span>
                      <span className="text-[10px] ml-2 px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                        {c.tipo} • PER {c.percepcao}
                      </span>
                      {empatado && (
                        <span className="text-[10px] ml-2 text-amber-400 font-semibold">
                          Empate! Rolar desempate
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      max="10"
                      placeholder="1d10"
                      value={c.iniciativa ?? ''}
                      onChange={(e) => alterarIniciativaManual(c.fichaId, e.target.value)}
                      className="w-14 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-center font-bold text-amber-300"
                    />
                    <button
                      onClick={() => rolarIniciativaUm(c.fichaId)}
                      className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-amber-400"
                      title="Rolar 1d10"
                    >
                      <Dices className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => removerDoCombate(c.fichaId)}
                      className="p-1.5 bg-slate-800 hover:bg-rose-900/60 rounded-lg text-slate-400 hover:text-rose-300"
                      title="Remover do combate"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* FILTROS E GRADE DE CONTROLE DA MESA */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-300">Painel Geral da Mesa (Tempo Real)</h2>
          <div className="flex gap-1.5 text-xs">
            {['TODOS', 'JOGADOR', 'NPC', 'CRIATURA'].map((tipo) => (
              <button
                key={tipo}
                onClick={() => setFiltroTipo(tipo)}
                className={`px-3 py-1.5 rounded-lg font-medium ${
                  filtroTipo === tipo
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {tipo === 'TODOS' ? 'Todos' : tipo}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {fichasFiltradas.map((ficha) => (
            <div
              key={ficha.id}
              className={`bg-slate-900 border rounded-xl p-4 space-y-3 ${
                ficha.hp_atual === 0
                  ? 'border-red-600/80 bg-red-950/20'
                  : 'border-slate-800'
              }`}
            >
              {/* Cabeçalho do Card */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-base">{ficha.nome}</h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-amber-400">
                      {ficha.tipo}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {ficha.raca} • {ficha.classe} • Nv {ficha.nivel} • RD {ficha.armadura_total}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => atualizarFicha(ficha.id, { visivel_jogadores: !ficha.visivel_jogadores })}
                    className={`p-1.5 rounded-lg border text-xs ${
                      ficha.visivel_jogadores
                        ? 'bg-slate-800 border-slate-700 text-slate-300'
                        : 'bg-purple-950/60 border-purple-700 text-purple-300'
                    }`}
                    title={ficha.visivel_jogadores ? 'Visível para jogadores' : 'Oculto dos jogadores'}
                  >
                    {ficha.visivel_jogadores ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => adicionarAoCombate(ficha)}
                    className="px-2 py-1.5 bg-slate-800 hover:bg-amber-500/20 hover:text-amber-400 rounded-lg text-[11px] font-semibold flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Combate
                  </button>
                  <button
                    onClick={() => aoAbrirFicha(ficha)}
                    className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300"
                    title="Abrir ficha completa"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Controles Rápidos de HP */}
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between text-xs">
                <span className="text-rose-400 font-bold flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5" /> {ficha.hp_atual}/{ficha.hp_max}
                </span>
                <div className="flex gap-1">
                  {[-5, -1, 1, 5].map((delta) => (
                    <button
                      key={delta}
                      onClick={() =>
                        atualizarFicha(ficha.id, {
                          hp_atual: Math.max(0, Math.min(ficha.hp_max, ficha.hp_atual + delta)),
                        })
                      }
                      className={`px-2 py-1 rounded font-bold ${
                        delta < 0
                          ? 'bg-rose-950/80 hover:bg-rose-900 text-rose-300'
                          : 'bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300'
                      }`}
                    >
                      {delta > 0 ? `+${delta}` : delta}
                    </button>
                  ))}
                </div>
              </div>

              {/* Controles Rápidos de Mana e Desgaste */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800 flex items-center justify-between">
                  <span className="text-sky-400 font-semibold flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> {ficha.pm_atual}/{ficha.pm_max}
                  </span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => atualizarFicha(ficha.id, { pm_atual: Math.max(0, ficha.pm_atual - 1) })}
                      className="px-1.5 bg-slate-800 rounded font-bold"
                    >-</button>
                    <button
                      onClick={() => atualizarFicha(ficha.id, { pm_atual: Math.min(ficha.pm_max, ficha.pm_atual + 1) })}
                      className="px-1.5 bg-slate-800 rounded font-bold"
                    >+</button>
                  </div>
                </div>

                <div className="bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800 flex items-center justify-between">
                  <span className={`font-semibold flex items-center gap-1 ${ficha.desgaste >= 4 ? 'text-red-400' : 'text-orange-400'}`}>
                    <Flame className="w-3.5 h-3.5" /> Desg: {ficha.desgaste}
                  </span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => atualizarFicha(ficha.id, { desgaste: Math.max(0, ficha.desgaste - 1) })}
                      className="px-1.5 bg-slate-800 rounded font-bold"
                    >-</button>
                    <button
                      onClick={() => atualizarFicha(ficha.id, { desgaste: ficha.desgaste + 1 })}
                      className="px-1.5 bg-slate-800 rounded font-bold"
                    >+</button>
                  </div>
                </div>
              </div>

              {ficha.hp_atual === 0 && (
                <div className="text-[11px] text-red-300 font-bold text-center bg-red-950/60 py-1 rounded">
                  ESTADO CRÍTICO (0 HP) — Rolar Resistência!
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}