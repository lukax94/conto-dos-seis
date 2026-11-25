import { useState } from 'react'
import { supabase } from './supabaseClient'
import { DADOS_CLASSES, LISTA_TODAS_CLASSES, calcularGanhoVitalidadeMana } from './dadosClasses'
import { ArrowUpCircle, Sparkles, BookOpen, X, Check } from 'lucide-react'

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

export default function PainelClasseLevelUp({ ficha }) {
  const [mostrarModal, setMostrarModal] = useState(false)
  const [trocarClasse, setTrocarClasse] = useState(false)
  const [novaClasse, setNovaClasse] = useState('Espadachim')
  const [atributosEscolhidos, setAtributosEscolhidos] = useState([])
  const [salvando, setSalvando] = useState(false)

  const dadosClasse = DADOS_CLASSES[ficha.classe]
  const nivelClasseAtual = ficha.nivel - (ficha.nivel_classe_anterior || 0)
  const proximoNivel = ficha.nivel + 1
  const proximoNivelClasse = nivelClasseAtual + 1

  const infoProximoNivel = dadosClasse?.niveis?.[proximoNivelClasse]
  const temToken = !ficha.classe_anterior && infoProximoNivel?.tokenMulticlasse

  const qtdPontosAttr = trocarClasse
    ? 0
    : (infoProximoNivel?.pontosAtributo || 0) + (infoProximoNivel?.pontosAtributoSeManter || 0)

  const classeParaCalculo = trocarClasse ? novaClasse : ficha.classe
  const subclasseParaCalculo = trocarClasse ? '' : ficha.subclasse
  const ganhoAuto = calcularGanhoVitalidadeMana(classeParaCalculo, subclasseParaCalculo, proximoNivel)
  const spGanho = 2 + (!trocarClasse ? infoProximoNivel?.spExtra || 0 : 0)

  async function salvarSubclasse(novoCaminho) {
    await supabase.from('fichas').update({ subclasse: novoCaminho }).eq('id', ficha.id)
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

    const atualizacao = {
      nivel: proximoNivel,
      sp_disponivel: (ficha.sp_disponivel || 0) + spGanho,
    }

    // Ganho automático de +1 Vitalidade ou +1 Mana (+5 Máx e +5 Atual)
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

    // Pontos de atributo da tabela de classe (respeitando teto 18)
    atributosEscolhidos.forEach((key) => {
      atualizacao[key] = Math.min(18, (ficha[key] || 8) + 1)
    })

    // Troca de classe via Token (Níveis 6 ou 12)
    if (temToken && trocarClasse) {
      atualizacao.classe_anterior = ficha.classe
      atualizacao.nivel_classe_anterior = nivelClasseAtual
      atualizacao.classe = novaClasse
      atualizacao.subclasse = ''
    }

    const { error } = await supabase.from('fichas').update(atualizacao).eq('id', ficha.id)
    setSalvando(false)

    if (error) {
      alert('Erro ao subir de nível: ' + error.message)
      return
    }

    setMostrarModal(false)
    setTrocarClasse(false)
    setAtributosEscolhidos([])
  }

  // Renderiza as habilidades desbloqueadas de uma classe até um determinado nível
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
      {/* Cabeçalho da Classe + Botão Subir de Nível */}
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

        {ficha.tipo !== 'CRIATURA' && ficha.nivel < 20 && (
          <button
            onClick={() => {
              setTrocarClasse(false)
              setAtributosEscolhidos([])
              setMostrarModal(true)
            }}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5"
          >
            <ArrowUpCircle className="w-4 h-4" /> Subir para Nível {proximoNivel}
          </button>
        )}
      </div>

      {/* Seletor de Caminho / Subclasse (ex: Feiticeiro Conjurador vs Combatente) */}
      {dadosClasse?.caminhos && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2">
          <span className="text-xs font-bold text-slate-300 block">Caminho da Classe:</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {dadosClasse.caminhos.map((c) => (
              <button
                key={c.id}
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

      {/* Habilidades Desbloqueadas */}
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

      {/* MODAL DE LEVEL UP */}
      {mostrarModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 z-50">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-amber-400 flex items-center gap-2">
                <Sparkles className="w-5 h-5" /> Subir para o Nível {proximoNivel}
              </h3>
              <button onClick={() => setMostrarModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Opção de Token de Multiclasse (Níveis 6 e 12) */}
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

            {/* Resumo dos ganhos automáticos */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1.5 text-xs">
              <p className="font-bold text-slate-200">Ganhos automáticos deste nível:</p>
              <p className="text-emerald-400">
                • +1 em {ganhoAuto === 'vitalidade' ? 'Vitalidade (+5 HP Máx e Atual)' : 'Mana (+5 PM Máx e Atual)'}
              </p>
              <p className="text-sky-400">• +{spGanho} Skill Points (SP)</p>
            </div>

            {/* Prévia da nova habilidade */}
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

            {/* Seleção de +1 em Atributo (quando o nível concede) */}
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
                onClick={() => setMostrarModal(false)}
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