import { supabase } from './supabaseClient'
import {
  Sun, Moon, Skull, HeartPulse, Dices,
  AlertTriangle, CheckCircle2, XCircle, RotateCcw
} from 'lucide-react'

const CONDICOES_PADRAO = [
  { nome: 'Ferido', desc: 'Testes físicos exigem maior esforço.' },
  { nome: 'Exausto', desc: 'Ações mais difíceis ou limitadas.' },
  { nome: 'Aterrorizado', desc: 'Dificuldade de agir racionalmente diante do medo.' },
  { nome: 'Contaminado', desc: 'Doença, veneno ou maldição progressiva.' },
  { nome: 'Corrompido', desc: 'Influência arcana, divina ou profana altera atitudes.' },
]

export default function PainelSobrevivencia({ ficha }) {
  const condicoesAtivas = Array.isArray(ficha.condicoes) ? ficha.condicoes : []
  const emEstadoCritico = ficha.hp_atual <= 0
  const descansosCurtos = ficha.descansos_curtos || 0
  const sucessos = ficha.estabilidade_sucessos || 0
  const falhas = ficha.morte_falhas || 0

  async function atualizar(campos) {
    await supabase.from('fichas').update(campos).eq('id', ficha.id)
  }

  // --- CONDIÇÕES ---
  function alternarCondicao(nomeCondicao) {
    const jaTem = condicoesAtivas.includes(nomeCondicao)
    const novas = jaTem
      ? condicoesAtivas.filter((c) => c !== nomeCondicao)
      : [...condicoesAtivas, nomeCondicao]
    atualizar({ condicoes: novas })
  }

  // --- DESCANSOS ---
  function fazerDescansoCurto() {
    if (descansosCurtos >= 2) return
    const hpPerdido = Math.max(0, ficha.hp_max - ficha.hp_atual)
    const pmPerdido = Math.max(0, ficha.pm_max - ficha.pm_atual)

    const novoHp = Math.min(ficha.hp_max, ficha.hp_atual + Math.floor(hpPerdido / 2))
    const novoPm = Math.min(ficha.pm_max, ficha.pm_atual + Math.floor(pmPerdido / 2))

    atualizar({
      hp_atual: novoHp,
      pm_atual: novoPm,
      desgaste: Math.max(0, ficha.desgaste - 1),
      descansos_curtos: descansosCurtos + 1,
    })
  }

  function fazerDescansoLongo() {
    const limparCondicoes =
      condicoesAtivas.length > 0 &&
      window.confirm('Deseja remover também as condições ativas com este Descanso Longo?')

    atualizar({
      hp_atual: ficha.hp_max,
      pm_atual: ficha.pm_max,
      desgaste: 0,
      descansos_curtos: 0,
      estabilidade_sucessos: 0,
      morte_falhas: 0,
      ...(limparCondicoes ? { condicoes: [] } : {}),
    })
  }

  // --- ESTADO CRÍTICO (TESTE DE RESISTÊNCIA E AJUSTES MANUAIS) ---
  async function aplicarSucessosManuais(quantidade) {
    const novosSucessos = sucessos + quantidade
    if (novosSucessos >= 3) {
      await atualizar({ hp_atual: 1, estabilidade_sucessos: 0, morte_falhas: 0 })
    } else {
      await atualizar({ estabilidade_sucessos: Math.max(0, novosSucessos) })
    }
  }

  async function rolarTesteMorte() {
    const penalidadeDesgaste = ficha.desgaste >= 4 ? -2 : 0
    const metadeExata = ficha.resistencia / 2 + penalidadeDesgaste
    const dado = Math.floor(Math.random() * 10) + 1

    let passou = false
    let resultado = 'FALHA'
    let detalhes = `Estado Crítico — Alvo RES: ≤ ${metadeExata}`

    if (dado === 1) {
      passou = true
      resultado = 'CRITICO'
      detalhes = 'Acerto Crítico no teste de Estado Crítico!'
    } else if (dado === 10) {
      passou = false
      resultado = 'ERRO_CRITICO'
      detalhes = 'Erro Crítico no teste de Estado Crítico!'
    } else if (dado <= Math.floor(metadeExata)) {
      passou = true
      resultado = 'SUCESSO'
    } else if (metadeExata % 1 !== 0 && dado === Math.ceil(metadeExata)) {
      const desempate = Math.floor(Math.random() * 10) + 1
      passou = desempate <= 5
      resultado = passou ? 'SUCESSO' : 'FALHA'
      detalhes = `Valor quebrado (${metadeExata})! Desempate: rolou ${desempate} (precisava ≤ 5)`
    }

    // Registra no feed ao vivo da mesa
    await supabase.from('rolagens').insert([{
      ficha_id: ficha.id,
      personagem_nome: ficha.nome,
      tipo_teste: 'Resistência (Estado Crítico)',
      dado_rolado: dado,
      alvo: Math.floor(metadeExata),
      resultado,
      detalhes,
    }])

    // Atualiza marcas automaticamente
    if (passou) {
      const incrementos = resultado === 'CRITICO' ? 2 : 1
      await aplicarSucessosManuais(incrementos)
    } else {
      const incrementos = resultado === 'ERRO_CRITICO' ? 2 : 1
      await atualizar({ morte_falhas: Math.min(3, falhas + incrementos) })
    }
  }

  function reanimarPersonagem() {
    atualizar({
      hp_atual: 1,
      estabilidade_sucessos: 0,
      morte_falhas: 0,
    })
  }

  return (
    <div className="space-y-4">
      {/* PAINEL DE ESTADO CRÍTICO (SÓ APARECE COM 0 HP) */}
      {emEstadoCritico && (
        <div className="bg-red-950/50 border-2 border-red-600 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-red-400 font-bold">
              <Skull className="w-5 h-5" />
              <span>
                {falhas >= 3 ? 'PERSONAGEM MORTO (3 Falhas)' : 'ESTADO CRÍTICO (0 HP — Inconsciente)'}
              </span>
            </div>
            <button
              onClick={reanimarPersonagem}
              className="text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1"
            >
              <HeartPulse className="w-3.5 h-3.5" /> Reanimar (1 PV)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {/* Marcas de Estabilidade */}
            <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-lg flex items-center justify-between">
              <span className="text-emerald-400 font-semibold">Estabilidade (3 = 1 PV)</span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3].map((n) => (
                  <button
                    key={n}
                    onClick={() => atualizar({ estabilidade_sucessos: sucessos === n ? n - 1 : n })}
                    className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                      sucessos >= n
                        ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                        : 'bg-slate-900 border-slate-700 text-slate-600'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>

            {/* Marcas de Morte */}
            <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-lg flex items-center justify-between">
              <span className="text-rose-400 font-semibold">Morte (3 = Morre)</span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3].map((n) => (
                  <button
                    key={n}
                    onClick={() => atualizar({ morte_falhas: falhas === n ? n - 1 : n })}
                    className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                      falhas >= n
                        ? 'bg-red-600 border-red-400 text-white'
                        : 'bg-slate-900 border-slate-700 text-slate-600'
                    }`}
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {falhas < 3 && (
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                onClick={rolarTesteMorte}
                className="text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-2 rounded-lg flex items-center gap-1.5"
              >
                <Dices className="w-4 h-4" /> Rolar Resistência (≤ {ficha.resistencia / 2})
              </button>

              {/* Controles manuais de Sucesso (dado físico) */}
              <button
                onClick={() => aplicarSucessosManuais(1)}
                className="text-xs bg-emerald-950/70 hover:bg-emerald-900/70 border border-emerald-800/60 text-emerald-300 px-3 py-2 rounded-lg font-medium"
              >
                +1 Acerto
              </button>
              <button
                onClick={() => aplicarSucessosManuais(2)}
                className="text-xs bg-emerald-950/70 hover:bg-emerald-900/70 border border-emerald-800/60 text-emerald-300 px-3 py-2 rounded-lg font-medium"
              >
                +2 Acertos (Crítico)
              </button>

              {/* Controles manuais de Falha (dado físico / dano) */}
              <button
                onClick={() => atualizar({ morte_falhas: Math.min(3, falhas + 1) })}
                className="text-xs bg-slate-800 hover:bg-red-900/70 text-red-300 px-3 py-2 rounded-lg"
              >
                +1 Falha
              </button>
              <button
                onClick={() => atualizar({ morte_falhas: Math.min(3, falhas + 2) })}
                className="text-xs bg-slate-800 hover:bg-red-900/70 text-red-300 px-3 py-2 rounded-lg"
              >
                Sofreu Dano/Erro Crítico (+2 Falhas)
              </button>

              <button
                onClick={() => atualizar({ estabilidade_sucessos: 0, morte_falhas: 0 })}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-2 rounded-lg flex items-center gap-1"
                title="Zerar marcas"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Zerar
              </button>
            </div>
          )}
        </div>
      )}

      {/* DESCANSOS E CONDIÇÕES */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
        {/* Descansos */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Descanso</h3>
            <p className="text-[11px] text-slate-500">
              Descansos curtos usados: <strong className="text-slate-300">{descansosCurtos}/2</strong>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              disabled={descansosCurtos >= 2}
              onClick={fazerDescansoCurto}
              className="text-xs bg-sky-500/15 hover:bg-sky-500/25 disabled:opacity-40 disabled:cursor-not-allowed text-sky-300 border border-sky-500/30 font-semibold px-3 py-2 rounded-lg flex items-center gap-1.5"
              title="Recupera metade do HP e PM perdidos e remove 1 Desgaste"
            >
              <Sun className="w-4 h-4" /> Descanso Curto
            </button>
            <button
              onClick={fazerDescansoLongo}
              className="text-xs bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/40 font-semibold px-3 py-2 rounded-lg flex items-center gap-1.5"
              title="Recupera todo HP/PM, zera Desgaste e reseta descansos curtos"
            >
              <Moon className="w-4 h-4" /> Descanso Longo
            </button>
          </div>
        </div>

        {/* Condições */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300 uppercase tracking-wider">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> Condições Ativas
          </div>
          <div className="flex flex-wrap gap-2">
            {CONDICOES_PADRAO.map(({ nome, desc }) => {
              const ativa = condicoesAtivas.includes(nome)
              return (
                <button
                  key={nome}
                  onClick={() => alternarCondicao(nome)}
                  title={desc}
                  className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition ${
                    ativa
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600'
                  }`}
                >
                  {ativa ? `✓ ${nome}` : nome}
                </button>
              )
            })}
          </div>

          {condicoesAtivas.length > 0 && (
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-[11px] text-slate-400 space-y-1">
              {CONDICOES_PADRAO.filter((c) => condicoesAtivas.includes(c.nome)).map((c) => (
                <p key={c.nome}>
                  <strong className="text-amber-300">{c.nome}:</strong> {c.desc}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}