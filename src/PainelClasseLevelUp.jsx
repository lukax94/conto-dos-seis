import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import { DADOS_CLASSES, LISTA_TODAS_CLASSES, calcularGanhoVitalidadeMana } from './dadosClasses'
import { ArrowUpCircle, Sparkles, BookOpen, X, Check, Award } from 'lucide-react'

const ATRIBUTOS_UPAVEIS = [
  { key: 'forca', label: 'Força' },
  { key: 'destreza', label: 'Destreza' },
  { key: 'habilidade', label: 'Habilidade' },
  { key: 'resistencia', label: 'Resistência' },
  { key: 'inteligencia', label: 'Inteligência' },
  { key: 'percepcao', label: 'Percepção' },
  { key: 'mira', label: 'Mira' },
  { key: 'magia', label: 'Magia' },
  { key: 'fe', label: 'Fé' },
  { key: 'carisma', label: 'Carisma' },
]

function erroColunaXpAusente(err) {
  const msg = String(err?.message || '').toLowerCase()
  return msg.includes("'xp'") || (msg.includes('xp') && msg.includes('schema cache'))
}

export default function PainelClasseLevelUp({ ficha }) {
  const xpAtual = Math.max(0, Number(ficha.xp ?? 0) || 0)

  const [mostrarModal, setMostrarModal] = useState(false)
  const [trocarClasse, setTrocarClasse] = useState(false)
  const [novaClasse, setNovaClasse] = useState('Espadachim')
  const [atributosEscolhidos, setAtributosEscolhidos] = useState([])
  const [salvando, setSalvando] = useState(false)
  const [xpInput, setXpInput] = useState(String(xpAtual))
  const [salvandoXp, setSalvandoXp] = useState(false)
  const [levelUpPorXp, setLevelUpPorXp] = useState(false)
  const [sobraXpPendente, setSobraXpPendente] = useState(0)

  useEffect(() => {
    setXpInput(String(xpAtual))
  }, [ficha.id, xpAtual])

  const dadosClasse = DADOS_CLASSES[ficha.classe]
  const nivelClasseAtual = ficha.nivel - (ficha.nivel_classe_anterior || 0)
  const proximoNivel = ficha.nivel + 1
  const proximoNivelClasse = nivelClasseAtual + 1
  const podeSubirNivel = ficha.tipo !== 'CRIATURA' && ficha.nivel < 20

  const infoProximoNivel = dadosClasse?.niveis?.[proximoNivelClasse]
  const temToken = !ficha.classe_anterior && infoProximoNivel?.tokenMulticlasse

  const qtdPontosAttr = trocarClasse
    ? 0
    : (infoProximoNivel?.pontosAtributo || 0) + (infoProximoNivel?.pontosAtributoSeManter || 0)

  const classeParaCalculo = trocarClasse ? novaClasse : ficha.classe
  const subclasseParaCalculo = trocarClasse ? '' : ficha.subclasse
  const ganhoAuto = calcularGanhoVitalidadeMana(classeParaCalculo, subclasseParaCalculo, proximoNivel)
  const spGanho = 2 + (!trocarClasse ? infoProximoNivel?.spExtra || 0 : 0)

  function abrirModalLevelUp(veioDeXp = false, sobraXp = 0) {
    setTrocarClasse(false)
    setAtributosEscolhidos([])
    setLevelUpPorXp(veioDeXp)
    setSobraXpPendente(Math.max(0, sobraXp))
    setMostrarModal(true)
  }

  async function atualizarCamposFichaSeguro(campos) {
    const { error } = await supabase.from('fichas').update(campos).eq('id', ficha.id)
    if (!error) return { ok: true, semColunaXp: false }

    if ('xp' in campos && erroColunaXpAusente(error)) {
      const { xp: _ignorado, ...camposSemXp } = campos
      if (Object.keys(camposSemXp).length > 0) {
        const { error: errFallback } = await supabase
          .from('fichas')
          .update(camposSemXp)
          .eq('id', ficha.id)
        if (errFallback) {
          alert('Erro ao atualizar ficha: ' + errFallback.message)
          return { ok: false, semColunaXp: true }
        }
      }
      alert(
        'A coluna "xp" ainda não existe na tabela "fichas" do Supabase. Rode no SQL Editor:\nALTER TABLE public.fichas ADD COLUMN IF NOT EXISTS xp integer NOT NULL DEFAULT 0;\nNOTIFY pgrst, \'reload schema\';'
      )
      return { ok: true, semColunaXp: true }
    }

    alert('Erro ao atualizar ficha: ' + error.message)
    return { ok: false, semColunaXp: false }
  }

  async function salvarSubclasse(novoCaminho) {
    await supabase.from('fichas').update({ subclasse: novoCaminho }).eq('id', ficha.id)
  }

  async function salvarXp(valorBruto) {
    const numero = Number(valorBruto)
    if (Number.isNaN(numero)) {
      setXpInput(String(xpAtual))
      return
    }

    const xpNormalizado = Math.max(0, Math.floor(numero))
    setXpInput(String(xpNormalizado))

    if (xpNormalizado === xpAtual && !(xpNormalizado >= 10 && podeSubirNivel)) {
      return
    }

    const sobraCalculada = xpNormalizado >= 10 ? xpNormalizado % 10 : 0

    setSalvandoXp(true)
    const resultado = await atualizarCamposFichaSeguro({ xp: xpNormalizado })
    setSalvandoXp(false)

    if (!resultado.ok) return

    if (xpNormalizado >= 10 && podeSubirNivel) {
      abrirModalLevelUp(true, sobraCalculada)
    }
  }

  function alternarAtributo(key) {
    if (atributosEscolhidos.includes(key)) {
      setAtributosEscolhidos((prev) => prev.filter((k) => k !== key))
    } else if (atributosEscolhidos.length < qtdPontosAttr) {
      setAtributosEscolhidos((prev) => [...prev, key])
    }
  }

  async function confirmarLevelUp() {
    if (qtdPontosAttr > 0 && atributosEscolhidos.length < qtdPontosAttr) {
      return alert(`Escolha ${qtdPontosAttr} atributo(s) para receber +1 antes de confirmar.`)
    }

    setSalvando(true)

    const sobraFinal = levelUpPorXp
      ? sobraXpPendente
      : xpAtual >= 10
      ? xpAtual % 10
      : xpAtual

    const atualizacao = {
      nivel: proximoNivel,
      xp: sobraFinal,
      sp_disponivel: (ficha.sp_disponivel || 0) + spGanho,
    }

    if (ganhoAuto === 'vitalidade') {
      const novaVit = (ficha.vitalidade || 8) + 1
      atualizacao.vitalidade = novaVit
      atualizacao.hp_max = novaVit * 5
      atualizacao.hp_atual = (ficha.hp_atual || 0) + 5
    } else {
      const novaMana = (ficha.mana || 8) + 1
      atualizacao.mana = novaMana
      atualizacao.pm_max = novaMana * 5
      atualizacao.pm_atual = (ficha.pm_atual || 0) + 5
    }

    atributosEscolhidos.forEach((key) => {
      atualizacao[key] = Math.min(18, (ficha[key] || 8) + 1)
    })

    if (temToken && trocarClasse) {
      atualizacao.classe_anterior = ficha.classe
      atualizacao.nivel_classe_anterior = nivelClasseAtual
      atualizacao.classe = novaClasse
      atualizacao.subclasse = ''
    }

    const resultado = await atualizarCamposFichaSeguro(atualizacao)
    setSalvando(false)

    if (!resultado.ok) return

    setXpInput(String(sobraFinal))
    setMostrarModal(false)
    setTrocarClasse(false)
    setLevelUpPorXp(false)
    setSobraXpPendente(0)
    setAtributosEscolhidos([])
  }

  function renderizarHabilidades(nomeClasse, ateNivel, subclasseAtiva) {
    const dados = DADOS_CLASSES[nomeClasse]
    if (!dados) {
      return (
        <p className="text-xs text-slate-500 italic">
          A tabela detalhada da classe <strong>{nomeClasse}</strong> ainda será cadastrada. O Level Up já aplica +2 SP e +1 Vitalidade/Mana automaticamente.
        </p>
      )
    }

    const niveisDesbloqueados = Object.entries(dados.niveis)
      .filter(([nv]) => Number(nv) <= ateNivel)
      .sort(([a], [b]) => Number(a) - Number(b))

    return (
      <div className="space-y-2">
        {niveisDesbloqueados.map(([nv, info]) => {
          const texto =
            info.porCaminho && subclasseAtiva && info.porCaminho[subclasseAtiva]
              ? info.porCaminho[subclasseAtiva]
              : info.descricao

          return (
            <div key={nv} className="bg-slate-950 border border-slate-800 rounded-xl p-3">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-bold text-amber-400">
                  Nível {nv} — {info.titulo}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{texto}</p>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-400" />
            {ficha.classe} (Nível {nivelClasseAtual})
          </h3>
          {ficha.classe_anterior && (
            <p className="text-xs text-slate-400">
              Classe anterior: {ficha.classe_anterior} (Nível {ficha.nivel_classe_anterior}) • Nível Total: {ficha.nivel}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {podeSubirNivel && (
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl">
              <Award className="w-4 h-4 text-amber-400" />
              <label htmlFor="campo-xp-classe" className="text-xs font-semibold text-slate-300">
                XP:
              </label>
              <input
                id="campo-xp-classe"
                type="number"
                min="0"
                value={xpInput}
                onChange={(e) => {
                  const val = e.target.value
                  setXpInput(val)
                  if (Number(val) >= 10) {
                    salvarXp(val)
                  }
                }}
                onBlur={(e) => salvarXp(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    salvarXp(e.currentTarget.value)
                  }
                }}
                className="w-14 bg-slate-900 border border-slate-700 rounded-lg px-2 py-0.5 text-center text-xs font-bold text-amber-300 focus:border-amber-400 focus:outline-none"
                title="Ao atingir 10 XP, o nível sobe e mantém a sobra para o próximo nível"
              />
              <span className="text-[11px] text-slate-400 font-semibold">
                / 10{salvandoXp ? ' • salvando...' : ''}
              </span>
            </div>
          )}

          {podeSubirNivel && (
            <button
              type="button"
              onClick={() => abrirModalLevelUp(false, xpAtual >= 10 ? xpAtual % 10 : xpAtual)}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5"
            >
              <ArrowUpCircle className="w-4 h-4" /> Subir para Nível {proximoNivel}
            </button>
          )}
        </div>
      </div>

      {dadosClasse?.caminhos && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2">
          <span className="text-xs font-bold text-slate-300 block">Caminho da Classe:</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {dadosClasse.caminhos.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => salvarSubclasse(c.id)}
                className={`text-xs px-3 py-2 rounded-lg border font-semibold text-left transition ${
                  ficha.subclasse === c.id
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Habilidades de {ficha.classe}
        </h4>
        {renderizarHabilidades(ficha.classe, nivelClasseAtual, ficha.subclasse)}

        {ficha.classe_anterior && (
          <div className="pt-2 space-y-2">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Habilidades Mantidas de {ficha.classe_anterior} (Níveis 1–{ficha.nivel_classe_anterior})
            </h4>
            {renderizarHabilidades(ficha.classe_anterior, ficha.nivel_classe_anterior, '')}
          </div>
        )}
      </div>

      {mostrarModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 z-50">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-amber-400 flex items-center gap-2">
                  <Sparkles className="w-5 h-5" /> Subir para o Nível {proximoNivel}
                </h3>
                {levelUpPorXp && (
                  <p className="text-[11px] text-emerald-400 font-semibold mt-0.5">
                    10 XP atingidos! Sobra para o próximo nível: {sobraXpPendente} XP.
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setMostrarModal(false)
                  setLevelUpPorXp(false)
                  setSobraXpPendente(0)
                }}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {temToken && (
              <div className="bg-amber-500/10 border border-amber-500/40 rounded-xl p-3 space-y-2">
                <p className="text-xs font-bold text-amber-300">
                  Token de Troca de Classe disponível!
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setTrocarClasse(false)}
                    className={`flex-1 text-xs py-2 rounded-lg font-bold ${
                      !trocarClasse ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    Manter {ficha.classe}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTrocarClasse(true)
                      setAtributosEscolhidos([])
                    }}
                    className={`flex-1 text-xs py-2 rounded-lg font-bold ${
                      trocarClasse ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    Trocar de Classe
                  </button>
                </div>

                {trocarClasse && (
                  <select
                    value={novaClasse}
                    onChange={(e) => setNovaClasse(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs mt-1"
                  >
                    {LISTA_TODAS_CLASSES.filter((c) => c !== ficha.classe).map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                )}
              </div>
            )}

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1.5 text-xs">
              <p className="font-bold text-slate-200">Ganhos automáticos deste nível:</p>
              <p className="text-emerald-400">
                • +1 em {ganhoAuto === 'vitalidade' ? 'Vitalidade (+5 HP Máx e Atual)' : 'Mana (+5 PM Máx e Atual)'}
              </p>
              <p className="text-sky-400">• +{spGanho} Skill Points (SP)</p>
              <p className="text-amber-300">
                • XP após confirmar: {levelUpPorXp ? sobraXpPendente : xpAtual >= 10 ? xpAtual % 10 : xpAtual} XP
              </p>
            </div>

            {!trocarClasse && infoProximoNivel && (
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1">
                <p className="text-xs font-bold text-amber-400">
                  Nova Habilidade: {infoProximoNivel.titulo}
                </p>
                <p className="text-xs text-slate-300">
                  {infoProximoNivel.porCaminho?.[ficha.subclasse] || infoProximoNivel.descricao}
                </p>
              </div>
            )}

            {qtdPontosAttr > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-200">
                  Escolha {qtdPontosAttr} atributo(s) para ganhar +1 ({atributosEscolhidos.length}/{qtdPontosAttr}):
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {ATRIBUTOS_UPAVEIS.map(({ key, label }) => {
                    const selecionado = atributosEscolhidos.includes(key)
                    const noTeto = (ficha[key] || 8) >= 18
                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={noTeto && !selecionado}
                        onClick={() => alternarAtributo(key)}
                        className={`text-xs px-2.5 py-2 rounded-lg border flex items-center justify-between transition ${
                          selecionado
                            ? 'bg-amber-500 text-slate-950 border-amber-300 font-bold'
                            : noTeto
                            ? 'bg-slate-950 border-slate-800 text-slate-600 cursor-not-allowed'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-amber-400'
                        }`}
                      >
                        <span>{label} ({ficha[key]})</span>
                        {selecionado && <Check className="w-3.5 h-3.5" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMostrarModal(false)
                  setLevelUpPorXp(false)
                  setSobraXpPendente(0)
                }}
                className="text-xs bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={salvando}
                onClick={confirmarLevelUp}
                className="text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-5 py-2 rounded-lg disabled:opacity-50"
              >
                {salvando ? 'Aplicando...' : 'Confirmar Level Up'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}