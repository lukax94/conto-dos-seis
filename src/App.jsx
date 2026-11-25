import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import {
  Dices, Heart, Sparkles, Shield, Plus, ArrowLeft,
  Flame, Eye, EyeOff, LogOut, ShieldCheck, Trash2,
  ChevronDown, ChevronUp, Award
} from 'lucide-react'
import AssistenteCriacao from './AssistenteCriacao'
import EscudoMestre from './EscudoMestre'
import PainelSobrevivencia from './PainelSobrevivencia'
import GrimorioMagias from './GrimorioMagias'
import EquipamentosFicha from './EquipamentosFicha'
import PericiasFicha from './PericiasFicha'
import TelaLogin from './TelaLogin'
import PainelAdmin from './PainelAdmin'
import PainelClasseLevelUp from './PainelClasseLevelUp'
import InventarioFicha from './InventarioFicha'
import AnotacoesFicha from './AnotacoesFicha'
import AssistentePericia from './AssistentePericia'
import AssistenteMagia from './AssistenteMagia'

const ATRIBUTOS_TESTAVEIS = [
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

export default function App() {
  const [fichas, setFichas] = useState([])
  const [fichaAtiva, setFichaAtiva] = useState(null)
  const [rolagens, setRolagens] = useState([])
  const [dificuldade, setDificuldade] = useState(0) // 0 = Comum, -2 = Difícil, -4 = Extrema
  const [novoNome, setNovoNome] = useState('')
  const [novoTipo, setNovoTipo] = useState('JOGADOR')
  const [mostrarAssistente, setMostrarAssistente] = useState(false)
  const [abrirAssistentePericia, setAbrirAssistentePericia] = useState(false)
  const [abrirAssistenteMagia, setAbrirAssistenteMagia] = useState(false)
  const [modoMestre, setModoMestre] = useState(false)
  const [abaAtiva, setAbaAtiva] = useState('ATRIBUTOS')
  const [feedAberto, setFeedAberto] = useState(true)

  // Autenticação e Permissões
  const [sessao, setSessao] = useState(null)
  const [perfil, setPerfil] = useState(null)
  const [carregandoAuth, setCarregandoAuth] = useState(true)
  const [mostrarAdmin, setMostrarAdmin] = useState(false)

  const ehMestre = perfil?.role === 'MESTRE' || perfil?.role === 'ADMIN'
  const ehAdmin = perfil?.role === 'ADMIN'

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSessao(session)
      if (session) carregarPerfil(session.user.id)
      else setCarregandoAuth(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessao(session)
      if (session) carregarPerfil(session.user.id)
      else {
        setPerfil(null)
        setModoMestre(false)
        setFichaAtiva(null)
        setCarregandoAuth(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  // Carrega fichas e ativa o Realtime
  useEffect(() => {
    buscarFichas()
    buscarRolagens()

    const canal = supabase
      .channel('mesa-ao-vivo')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'fichas' }, () => {
        buscarFichas()
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'rolagens' }, (payload) => {
        setRolagens((prev) => [payload.new, ...prev].slice(0, 15))
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'rolagens' }, () => {
        buscarRolagens()
      })
      .subscribe()

    return () => supabase.removeChannel(canal)
  }, [])

  // Mantém fichaAtiva sempre sincronizada com a lista de fichas (Realtime / Descanso)
  useEffect(() => {
    if (!fichaAtiva) return
    const atualizada = fichas.find((f) => f.id === fichaAtiva.id)
    if (atualizada) setFichaAtiva(atualizada)
  }, [fichas])

  async function carregarPerfil(userId) {
    const { data } = await supabase.from('perfis').select('*').eq('id', userId).single()
    setPerfil(data || null)
    setCarregandoAuth(false)
  }

  async function buscarFichas() {
    const { data } = await supabase.from('fichas').select('*').order('created_at', { ascending: false })
    if (data) setFichas(data)
  }

  async function buscarRolagens() {
    const { data } = await supabase.from('rolagens').select('*').order('created_at', { ascending: false }).limit(15)
    if (data) setRolagens(data)
  }

  async function alternarOculta(e, ficha) {
    e.stopPropagation()
    await supabase.from('fichas').update({ oculta: !ficha.oculta }).eq('id', ficha.id)
    buscarFichas()
  }

  async function excluirFicha(ficha, e) {
    if (e) e.stopPropagation()

    const confirmou = window.confirm(
      `Tem certeza que deseja excluir permanentemente a ficha "${ficha.nome}"?`
    )
    if (!confirmou) return

    const { error } = await supabase.from('fichas').delete().eq('id', ficha.id)

    if (error) {
      alert('Erro ao excluir ficha: ' + error.message)
      console.error(error)
      return
    }

    if (fichaAtiva?.id === ficha.id) {
      setFichaAtiva(null)
    }

    buscarFichas()
  }

  async function limparFeed(e) {
    e.stopPropagation()
    const confirmou = window.confirm('Deseja limpar todo o histórico de rolagens da mesa?')
    if (!confirmou) return

    const { error } = await supabase.from('rolagens').delete().not('id', 'is', null)
    if (error) {
      alert('Erro ao limpar o feed: ' + error.message)
      return
    }

    setRolagens([])
  }

  async function criarFicha(e) {
    e.preventDefault()
    if (!novoNome.trim()) return

    const tipoFinal = ehMestre ? novoTipo : 'JOGADOR'

    const { error } = await supabase
      .from('fichas')
      .insert([{
        nome: novoNome,
        tipo: tipoFinal,
        oculta: tipoFinal === 'CRIATURA',
        user_id: sessao.user.id,
      }])

    if (error) {
      alert('Erro ao salvar no Supabase: ' + error.message)
      console.error(error)
      return
    }

    setNovoNome('')
    buscarFichas()
  }

  async function atualizarCampo(campo, valor) {
    if (!fichaAtiva) return
    await supabase.from('fichas').update({ [campo]: valor }).eq('id', fichaAtiva.id)
  }

  async function atualizarAtributo(attrKey, valorDigitado) {
    if (!fichaAtiva) return
    const ehFixo = attrKey === 'vitalidade' || attrKey === 'mana'
    let valor = Math.max(1, Number(valorDigitado) || 1)

    if (!ehFixo && fichaAtiva.tipo !== 'CRIATURA' && valor > 18) valor = 18

    const campos = { [attrKey]: valor }

    if (attrKey === 'vitalidade') {
      campos.hp_max = valor * 5
      if (fichaAtiva.hp_atual > campos.hp_max) campos.hp_atual = campos.hp_max
    }
    if (attrKey === 'mana') {
      campos.pm_max = valor * 5
      if (fichaAtiva.pm_atual > campos.pm_max) campos.pm_atual = campos.pm_max
    }

    const { error } = await supabase
      .from('fichas')
      .update(campos)
      .eq('id', fichaAtiva.id)

    if (error) {
      console.error('Erro ao atualizar atributo:', error)
      alert('Erro ao salvar atributo: ' + error.message)
      return
    }

    setFichaAtiva((prev) => ({ ...prev, ...campos }))
  }

  async function atualizarStatus(campos) {
    if (!fichaAtiva) return
    const { error } = await supabase
      .from('fichas')
      .update(campos)
      .eq('id', fichaAtiva.id)

    if (error) {
      console.error('Erro ao atualizar status:', error)
      return
    }

    setFichaAtiva((prev) => ({ ...prev, ...campos }))
  }

  async function rolarAtributo(attrKey, attrLabel) {
    if (!fichaAtiva) return
    const valorAttr = fichaAtiva[attrKey]
    const penalidadeDesgaste = attrKey === 'resistencia' && fichaAtiva.desgaste >= 4 ? -2 : 0
    const metadeExata = valorAttr / 2 + dificuldade + penalidadeDesgaste
    const dado = Math.floor(Math.random() * 10) + 1

    let resultado = 'FALHA'
    let detalhes = `Alvo: ≤ ${metadeExata}`

    if (dado === 1) {
      resultado = 'CRITICO'
      detalhes = 'Acerto Crítico!'
    } else if (dado === 10) {
      resultado = 'ERRO_CRITICO'
      detalhes = 'Erro Crítico! (Ataque de oportunidade em combate)'
    } else if (dado <= Math.floor(metadeExata)) {
      resultado = 'SUCESSO'
    } else if (metadeExata % 1 !== 0 && dado === Math.ceil(metadeExata)) {
      const desempate = Math.floor(Math.random() * 10) + 1
      resultado = desempate <= 5 ? 'SUCESSO' : 'FALHA'
      detalhes = `Valor quebrado (${metadeExata})! Desempate: rolou ${desempate} (precisava ≤ 5)`
    }

    const labelDif = dificuldade === 0 ? 'Comum' : dificuldade === -2 ? 'Difícil' : 'Extrema'

    await supabase.from('rolagens').insert([{
      ficha_id: fichaAtiva.id,
      personagem_nome: fichaAtiva.nome,
      tipo_teste: `${attrLabel} (${labelDif})`,
      dado_rolado: dado,
      alvo: Math.floor(metadeExata),
      resultado,
      detalhes
    }])
  }

  // Bloqueio de tela se ainda carregando ou sem login
  if (carregandoAuth) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center text-sm">
        Carregando mesa...
      </div>
    )
  }

  if (!sessao) {
    return <TelaLogin />
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="p-4 max-w-4xl mx-auto">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4 mb-6">
          <div className="flex flex-wrap items-center gap-2">
            {ehMestre && (
              <button
                onClick={() => {
                  setModoMestre(!modoMestre)
                  setFichaAtiva(null)
                }}
                className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition ${modoMestre
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-slate-800 text-amber-400 border-slate-700 hover:bg-slate-700'
                  }`}
              >
                {modoMestre ? 'Sair do Escudo' : 'Escudo do Mestre'}
              </button>
            )}

            {ehAdmin && (
              <button
                onClick={() => setMostrarAdmin(true)}
                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 flex items-center gap-1"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Usuários
              </button>
            )}

            <button
              onClick={() => supabase.auth.signOut()}
              className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/60 text-slate-300 flex items-center gap-1"
              title={`Logado como ${perfil?.nome} (${perfil?.role})`}
            >
              <LogOut className="w-3.5 h-3.5" /> Sair
            </button>
          </div>

          <h1 className="text-2xl font-bold text-amber-400 flex items-center gap-2">
            <Dices className="w-7 h-7" /> Conto dos Seis
          </h1>

          {fichaAtiva && (
            <button
              onClick={() => setFichaAtiva(null)}
              className="flex items-center gap-1 text-sm bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg"
            >
              <ArrowLeft className="w-4 h-4" /> Todas as Fichas
            </button>
          )}
        </header>

        {/* TELA 1: ESCUDO DO MESTRE OU LISTA DE FICHAS */}
        {modoMestre && !fichaAtiva ? (
          <EscudoMestre
            fichas={fichas}
            aoAbrirFicha={(ficha) => setFichaAtiva(ficha)}
          />
        ) : !fichaAtiva ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMostrarAssistente(true)}
                className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm"
              >
                <Plus className="w-4 h-4" /> Novo Personagem (Assistente 3d8)
              </button>

              {ehMestre && (
                <>
                  <button
                    type="button"
                    onClick={() => setAbrirAssistentePericia(true)}
                    className="w-full sm:w-auto bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 font-bold px-3.5 py-2.5 rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm"
                  >
                    <Award className="w-4 h-4" /> Assistente de Perícia
                  </button>

                  <button
                    type="button"
                    onClick={() => setAbrirAssistenteMagia(true)}
                    className="w-full sm:w-auto bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40 font-bold px-3.5 py-2.5 rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm"
                  >
                    <Sparkles className="w-4 h-4" /> Assistente de Magia
                  </button>
                </>
              )}
            </div>

            <form onSubmit={criarFicha} className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder={ehMestre ? 'Nome do Personagem, NPC ou Criatura...' : 'Nome do seu Personagem...'}
                value={novoNome}
                onChange={(e) => setNovoNome(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-400"
              />
              {ehMestre && (
                <select
                  value={novoTipo}
                  onChange={(e) => setNovoTipo(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="JOGADOR">Jogador</option>
                  <option value="NPC">NPC</option>
                  <option value="CRIATURA">Criatura</option>
                </select>
              )}
              <button type="submit" className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-4 py-2 rounded-lg flex items-center justify-center gap-1 text-sm">
                <Plus className="w-4 h-4" /> Criar Ficha
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {fichas
                .filter((f) => {
                  if (ehMestre) return true
                  if (f.oculta) return false
                  if (f.tipo !== 'JOGADOR') return false
                  return f.user_id === sessao.user.id
                })
                .map((ficha) => (
                  <div
                    key={ficha.id}
                    onClick={() => setFichaAtiva(ficha)}
                    className={`bg-slate-900 hover:bg-slate-800/80 border p-4 rounded-xl cursor-pointer transition ${ficha.oculta ? 'border-amber-500/40 opacity-80' : 'border-slate-800'
                      }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h2 className="text-lg font-bold flex items-center gap-2">
                          {ficha.nome}
                          {ficha.oculta && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold">
                              Oculta
                            </span>
                          )}
                        </h2>
                        <p className="text-xs text-slate-400">{ficha.raca} • {ficha.classe} • Nível {ficha.nivel}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {ehMestre && (
                          <>
                            <button
                              onClick={(e) => alternarOculta(e, ficha)}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                              title={ficha.oculta ? 'Mostrar para jogadores' : 'Ocultar dos jogadores'}
                            >
                              {ficha.oculta ? <EyeOff className="w-3.5 h-3.5 text-amber-400" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>
                            <button
                              onClick={(e) => excluirFicha(ficha, e)}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/70 text-slate-400 hover:text-rose-400 transition"
                              title="Excluir ficha"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-amber-400">
                          {ficha.tipo}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-4 mt-3 text-xs">
                      <span className="text-rose-400 flex items-center gap-1"><Heart className="w-3.5 h-3.5" /> {ficha.hp_atual}/{ficha.hp_max}</span>
                      <span className="text-sky-400 flex items-center gap-1"><Sparkles className="w-3.5 h-3.5" /> {ficha.pm_atual}/{ficha.pm_max}</span>
                      <span className="text-slate-300 flex items-center gap-1"><Shield className="w-3.5 h-3.5" /> RD {ficha.armadura_total}</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ) : (
          /* TELA 2: FICHA ATIVA */
          <div className="space-y-6">
            {/* Status Rápidos */}
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <div>
                  <h2 className="text-xl font-bold">{fichaAtiva.nome}</h2>
                  <p className="text-xs text-slate-400">{fichaAtiva.raca} • {fichaAtiva.classe} • Nível {fichaAtiva.nivel}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 text-xs">
                    <Flame className={`w-4 h-4 ${fichaAtiva.desgaste >= 4 ? 'text-red-500' : 'text-orange-400'}`} />
                    <span>Desgaste:</span>
                    <button onClick={() => atualizarCampo('desgaste', Math.max(0, fichaAtiva.desgaste - 1))} className="px-2 py-0.5 bg-slate-800 rounded">-</button>
                    <span className="font-bold">{fichaAtiva.desgaste}</span>
                    <button onClick={() => atualizarCampo('desgaste', fichaAtiva.desgaste + 1)} className="px-2 py-0.5 bg-slate-800 rounded">+</button>
                  </div>

                  {ehMestre && (
                    <button
                      onClick={() => excluirFicha(fichaAtiva)}
                      className="text-xs px-2.5 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/80 border border-rose-800/60 text-rose-300 flex items-center gap-1 transition"
                      title="Excluir esta ficha"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Excluir
                    </button>
                  )}
                </div>
              </div>

              {fichaAtiva.desgaste >= 4 && (
                <div className="text-xs bg-red-950/60 border border-red-800 text-red-300 p-2 rounded-lg">
                  Atenção: 4+ marcadores de Desgaste (-2 em Resistência e sem ações comuns).
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                {/* HP */}
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <div className="text-xs text-rose-400 font-semibold mb-1">Vida (HP)</div>
                  <div className="flex items-center justify-between">
                    <button onClick={() => atualizarCampo('hp_atual', Math.max(0, fichaAtiva.hp_atual - 1))} className="px-2.5 py-1 bg-slate-800 rounded font-bold">-</button>
                    <div className="flex items-center gap-1">
                      <input
                        key={`hp-atual-${fichaAtiva.hp_atual}`}
                        type="number"
                        defaultValue={fichaAtiva.hp_atual}
                        onBlur={(e) =>
                          atualizarStatus({
                            hp_atual: Math.max(0, Math.min(fichaAtiva.hp_max, Number(e.target.value) || 0)),
                          })
                        }
                        onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
                        className="w-20 bg-slate-950 border border-slate-700 rounded px-1 py-0.5 text-center font-bold text-rose-400 focus:border-rose-400 focus:outline-none"
                      />
                      <span className="text-slate-500">/</span>
                      <span className="text-slate-400 text-sm font-semibold">{fichaAtiva.hp_max}</span>
                    </div>
                    <button onClick={() => atualizarCampo('hp_atual', Math.min(fichaAtiva.hp_max, fichaAtiva.hp_atual + 1))} className="px-2.5 py-1 bg-slate-800 rounded font-bold">+</button>
                  </div>
                </div>

                {/* Mana */}
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <div className="text-xs text-sky-400 font-semibold mb-1">Mana (PM)</div>
                  <div className="flex items-center justify-between">
                    <button onClick={() => atualizarCampo('pm_atual', Math.max(0, fichaAtiva.pm_atual - 1))} className="px-2.5 py-1 bg-slate-800 rounded font-bold">-</button>
                    <div className="flex items-center gap-1">
                      <input
                        key={`pm-atual-${fichaAtiva.pm_atual}`}
                        type="number"
                        defaultValue={fichaAtiva.pm_atual}
                        onBlur={(e) =>
                          atualizarStatus({
                            pm_atual: Math.max(0, Math.min(fichaAtiva.pm_max, Number(e.target.value) || 0)),
                          })
                        }
                        onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
                        className="w-20 bg-slate-950 border border-slate-700 rounded px-1 py-0.5 text-center font-bold text-sky-400 focus:border-sky-400 focus:outline-none"
                      />
                      <span className="text-slate-500">/</span>
                      <span className="text-slate-400 text-sm font-semibold">{fichaAtiva.pm_max}</span>
                    </div>
                    <button onClick={() => atualizarCampo('pm_atual', Math.min(fichaAtiva.pm_max, fichaAtiva.pm_atual + 1))} className="px-2.5 py-1 bg-slate-800 rounded font-bold">+</button>
                  </div>
                </div>
              </div>
            </div>

            <PainelSobrevivencia ficha={fichaAtiva} />

            {/* Barra de Abas da Ficha */}
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-1.5 bg-slate-900 p-1.5 rounded-xl border border-slate-800">
              {[
                { id: 'ATRIBUTOS', label: 'Atributos' },
                { id: 'CLASSE', label: 'Classe' },
                { id: 'EQUIPAMENTOS', label: 'Equip.' },
                { id: 'INVENTARIO', label: 'Inventário' },
                { id: 'MAGIAS', label: 'Magias' },
                { id: 'PERICIAS', label: 'Perícias' },
                { id: 'ANOTACOES', label: 'Notas' }
              ].map((aba) => (
                <button
                  key={aba.id}
                  onClick={() => setAbaAtiva(aba.id)}
                  className={`py-2 rounded-lg text-xs font-bold transition ${abaAtiva === aba.id
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    }`}
                >
                  {aba.label}
                </button>
              ))}
            </div>

            {/* Conteúdo da Aba Selecionada */}
            {abaAtiva === 'ATRIBUTOS' && (
              <div className="space-y-4">
                {/* Régua de Dificuldade */}
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400">Dificuldade do teste:</span>
                  {[
                    { label: 'Comum', val: 0 },
                    { label: 'Difícil (-2)', val: -2 },
                    { label: 'Extrema (-4)', val: -4 },
                  ].map((d) => (
                    <button
                      key={d.val}
                      onClick={() => setDificuldade(d.val)}
                      className={`px-3 py-1.5 rounded-lg font-medium ${dificuldade === d.val ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                        }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>

                {/* Grade de Atributos com Input Manual */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {ATRIBUTOS_TESTAVEIS.map(({ key, label, fixo }) => {
                    const valor = fichaAtiva[key] ?? 8
                    return (
                      <div
                        key={key}
                        className={`bg-slate-900 border rounded-xl p-3 flex flex-col items-center gap-2 ${fixo ? 'border-slate-700/80 bg-slate-900/60' : 'border-slate-800'
                          }`}
                      >
                        <span className="text-xs font-semibold text-slate-400">{label}</span>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => atualizarAtributo(key, valor - 1)}
                            className="text-xs px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded font-bold"
                          >
                            -
                          </button>
                          <input
                            key={`${key}-${valor}`}
                            type="number"
                            min="1"
                            max={fixo || fichaAtiva.tipo === 'CRIATURA' ? undefined : 18}
                            defaultValue={valor}
                            onBlur={(e) => atualizarAtributo(key, e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
                            className="w-14 bg-slate-950 border border-slate-700 rounded-lg py-1 text-center text-base font-bold text-slate-100 focus:border-amber-400 focus:outline-none"
                          />
                          <button
                            onClick={() => atualizarAtributo(key, valor + 1)}
                            className="text-xs px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded font-bold"
                          >
                            +
                          </button>
                        </div>

                        {fixo ? (
                          <span className="text-[11px] text-slate-400 font-medium">
                            {key === 'vitalidade' ? `HP Máx: ${valor * 5}` : `PM Máx: ${valor * 5}`}
                          </span>
                        ) : (
                          <button
                            onClick={() => rolarAtributo(key, label)}
                            className="w-full text-xs bg-amber-500/15 hover:bg-amber-500/30 text-amber-400 py-1.5 rounded-lg font-semibold"
                          >
                            Rolar (≤ {valor / 2})
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
            {abaAtiva === 'INVENTARIO' && (
              <InventarioFicha
                ficha={fichaAtiva}
                aoAtualizarFicha={(campos) => setFichaAtiva((prev) => ({ ...prev, ...campos }))}
              />
            )}
            {abaAtiva === 'ANOTACOES' && <AnotacoesFicha ficha={fichaAtiva} />}
            {abaAtiva === 'EQUIPAMENTOS' && <EquipamentosFicha ficha={fichaAtiva} />}
            {abaAtiva === 'MAGIAS' && (
              <div className="space-y-3">
                {ehMestre && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setAbrirAssistenteMagia(true)}
                      className="text-xs bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5"
                    >
                      <Sparkles className="w-4 h-4" /> Assistente de Magia
                    </button>
                  </div>
                )}
                <GrimorioMagias ficha={fichaAtiva} />
              </div>
            )}
            {abaAtiva === 'PERICIAS' && (
              <div className="space-y-3">
                {ehMestre && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setAbrirAssistentePericia(true)}
                      className="text-xs bg-purple-500 hover:bg-purple-400 text-slate-950 font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5"
                    >
                      <Award className="w-4 h-4" /> Assistente de Perícia
                    </button>
                  </div>
                )}
                <PericiasFicha ficha={fichaAtiva} />
              </div>
            )}
            {abaAtiva === 'CLASSE' && <PainelClasseLevelUp ficha={fichaAtiva} />}
          </div>
        )}

        {/* HISTÓRICO DE ROLAGENS AO VIVO (APENAS NA FICHA ATIVA) */}
        {fichaAtiva && (
          <section className="mt-8 border-t border-slate-800 pt-5">
            <div
              onClick={() => setFeedAberto(!feedAberto)}
              className="flex items-center justify-between cursor-pointer select-none bg-slate-900/70 hover:bg-slate-900 border border-slate-800 px-3.5 py-2.5 rounded-xl transition"
            >
              <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                {feedAberto ? <ChevronUp className="w-4 h-4 text-amber-400" /> : <ChevronDown className="w-4 h-4 text-amber-400" />}
                Rolagens da Mesa (Ao Vivo)
                <span className="text-[11px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">
                  {rolagens.length}
                </span>
              </h3>

              {ehMestre && rolagens.length > 0 && (
                <button
                  onClick={limparFeed}
                  className="text-xs px-2.5 py-1 rounded-lg bg-rose-950/60 hover:bg-rose-900/80 border border-rose-800/60 text-rose-300 flex items-center gap-1 transition"
                  title="Limpar todo o histórico de rolagens"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Limpar Feed
                </button>
              )}
            </div>

            {feedAberto && (
              <div className="space-y-2 mt-3">
                {rolagens.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-4">
                    Nenhuma rolagem registrada ainda.
                  </p>
                ) : (
                  rolagens.map((r) => (
                    <div key={r.id} className="bg-slate-900 border border-slate-800 px-3 py-2 rounded-lg flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-slate-200">{r.personagem_nome}</span>
                        <span className="text-slate-400"> rolou {r.tipo_teste}</span>
                        <p className="text-[11px] text-slate-500">{r.detalhes}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold bg-slate-950 px-2.5 py-1 rounded border border-slate-700">{r.dado_rolado}</span>
                        <span className={`font-bold px-2 py-0.5 rounded ${r.resultado === 'CRITICO' ? 'bg-amber-500 text-slate-950' :
                          r.resultado === 'SUCESSO' ? 'bg-emerald-500/20 text-emerald-400' :
                            r.resultado === 'ERRO_CRITICO' ? 'bg-red-600 text-white' :
                              'bg-rose-500/20 text-rose-400'
                          }`}>
                          {r.resultado.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </section>
        )}

        {mostrarAssistente && (
          <AssistenteCriacao
            ehMestre={ehMestre}
            aoFechar={() => setMostrarAssistente(false)}
            aoSalvar={() => {
              setMostrarAssistente(false)
              buscarFichas()
            }}
          />
        )}

        {ehMestre && abrirAssistentePericia && (
          <AssistentePericia
            ficha={fichaAtiva}
            aoFechar={() => setAbrirAssistentePericia(false)}
            aoSalvar={() => {
              setAbrirAssistentePericia(false)
              buscarFichas()
            }}
          />
        )}

        {ehMestre && abrirAssistenteMagia && (
          <AssistenteMagia
            ficha={fichaAtiva}
            aoFechar={() => setAbrirAssistenteMagia(false)}
            aoSalvar={() => {
              setAbrirAssistenteMagia(false)
              buscarFichas()
            }}
          />
        )}

        {mostrarAdmin && (
          <PainelAdmin aoFechar={() => setMostrarAdmin(false)} meuId={sessao.user.id} />
        )}
      </div>
    </div>
  )
}