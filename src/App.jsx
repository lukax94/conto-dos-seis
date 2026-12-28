import { useEffect, useRef, useState } from 'react'
import { supabase } from './supabaseClient'
import {
  Dices, Heart, Sparkles, Shield, Plus, ArrowLeft,
  Flame, Eye, EyeOff, LogOut, ShieldCheck, Trash2,
  ChevronDown, ChevronUp, Award, Swords, X, BookOpen
} from 'lucide-react'
import AssistenteCriacao from './AssistenteCriacao'
import EscudoMestre from './EscudoMestre'
import FichaCriaturaDetalhes from './FichaCriaturaDetalhes'
import PainelSobrevivencia from './PainelSobrevivencia'
import GrimorioMagias from './GrimorioMagias'
import EquipamentosFicha from './EquipamentosFicha'
import PericiasFicha from './PericiasFicha'
import TelaLogin from './TelaLogin'
import TelaRedefinicaoSenha from './TelaRedefinicaoSenha'
import PainelAdmin from './PainelAdmin'
import PainelClasseLevelUp from './PainelClasseLevelUp'
import InventarioFicha from './InventarioFicha'
import AnotacoesFicha from './AnotacoesFicha'
import AssistentePericia from './AssistentePericia'
import AssistenteMagia from './AssistenteMagia'
import ManualRegras from './ManualRegras'
import MapaHex from './MapaHex'
import FichaGaveta from './FichaGaveta'
import AvatarFicha from './AvatarFicha'

const ATRIBUTOS_TESTAVEIS = [
  { key: 'forca', label: 'Força' },
  { key: 'destreza', label: 'Destreza' },
  { key: 'habilidade', label: 'Habilidade' },
  { key: 'vitalidade', label: 'Vitalidade', fixo: true },
  { key: 'resistencia', label: 'Resistência' },
  { key: 'inteligencia', label: 'Inteligência' },
  { key: 'percepcao', label: 'Percepção' },
  { key: 'iniciativa', label: 'Iniciativa', rolavelIniciativa: true },
  { key: 'mira', label: 'Mira' },
  { key: 'mana', label: 'Mana', fixo: true },
  { key: 'magia', label: 'Magia' },
  { key: 'fe', label: 'Fé' },
  { key: 'carisma', label: 'Carisma' },
]

function valorPadraoAtributo(ficha) {
  return ficha?.tipo === 'CRIATURA' ? 9 : 8
}

function calcularIniciativaBase(ficha) {
  const destreza = obterAtributoComPadrao(ficha, 'destreza')
  const percepcao = obterAtributoComPadrao(ficha, 'percepcao')
  return Math.floor((destreza + percepcao) / 2)
}

function obterAtributoComPadrao(ficha, attrKey) {
  if (attrKey === 'iniciativa') {
    const rawIni = ficha?.iniciativa
    if (rawIni !== null && rawIni !== undefined && rawIni !== '') {
      const numIni = Number(rawIni)
      if (!Number.isNaN(numIni)) return numIni
    }
    return calcularIniciativaBase(ficha)
  }
  const raw = ficha?.[attrKey]
  if (raw === null || raw === undefined || raw === '') {
    return valorPadraoAtributo(ficha)
  }
  const num = Number(raw)
  return Number.isNaN(num) ? valorPadraoAtributo(ficha) : num
}

function estiloResultadoBadge(resultado) {
  if (resultado === 'CRITICO') return 'bg-amber-500 text-slate-950'
  if (resultado === 'SUCESSO') return 'bg-emerald-500/20 text-emerald-400'
  if (resultado === 'ERRO_CRITICO') return 'bg-red-600 text-white'
  return 'bg-rose-500/20 text-rose-400'
}

function estiloBannerDestaque(resultado) {
  if (resultado === 'CRITICO') return 'bg-slate-900/95 border-amber-400 shadow-amber-500/20'
  if (resultado === 'SUCESSO') return 'bg-slate-900/95 border-emerald-400 shadow-emerald-500/15'
  if (resultado === 'ERRO_CRITICO') return 'bg-red-950/95 border-red-500 shadow-red-600/25'
  return 'bg-slate-900/95 border-rose-500/80 shadow-rose-500/15'
}

export default function App() {
  const [fichas, setFichas] = useState([])
  const [fichaAtiva, setFichaAtiva] = useState(null)
  const [rolagens, setRolagens] = useState([])
  const [rolagemDestaque, setRolagemDestaque] = useState(null)
  const [dificuldade, setDificuldade] = useState(0)
  const [novoNome, setNovoNome] = useState('')
  const [novoTipo, setNovoTipo] = useState('JOGADOR')
  const [mostrarAssistente, setMostrarAssistente] = useState(false)
  const [abrirAssistentePericia, setAbrirAssistentePericia] = useState(false)
  const [abrirAssistenteMagia, setAbrirAssistenteMagia] = useState(false)
  const [mostrarManual, setMostrarManual] = useState(false)
  const [mostrarMapa, setMostrarMapa] = useState(false)
  const [temaClaro, setTemaClaro] = useState(() => localStorage.getItem('conto-tema') === 'claro')
  useEffect(() => {
    document.documentElement.classList.toggle('light', temaClaro)
    localStorage.setItem('conto-tema', temaClaro ? 'claro' : 'escuro')
  }, [temaClaro])
  const [modoMestre, setModoMestre] = useState(false)
  const [abaAtiva, setAbaAtiva] = useState('ATRIBUTOS')
  // Persiste a tela atual para F5 recarregar no mesmo lugar
  const restaurouTelaRef = useRef(false)
  useEffect(() => {
    if (!restaurouTelaRef.current) return
    try {
      sessionStorage.setItem('conto-tela', JSON.stringify({
        fichaId: fichaAtiva?.id || null, modoMestre, mostrarMapa, abaAtiva,
      }))
    } catch {}
  }, [fichaAtiva?.id, modoMestre, mostrarMapa, abaAtiva])
  useEffect(() => {
    if (restaurouTelaRef.current || !fichas.length) return
    restaurouTelaRef.current = true
    try {
      const tela = JSON.parse(sessionStorage.getItem('conto-tela') || 'null')
      if (!tela) return
      if (tela.fichaId) {
        const ficha = fichas.find((f) => f.id === tela.fichaId)
        if (ficha) setFichaAtiva(ficha)
      }
      if (tela.modoMestre) setModoMestre(true)
      if (tela.mostrarMapa) setMostrarMapa(true)
      if (tela.abaAtiva) setAbaAtiva(tela.abaAtiva)
    } catch {}
  }, [fichas])
  const [feedAberto, setFeedAberto] = useState(true)
  const [alertaCombate, setAlertaCombate] = useState(false)
  const [turnoFichaId, setTurnoFichaId] = useState(null)
  const [iniciativaFisicaInput, setIniciativaFisicaInput] = useState('')
  const [iniciativasRecebidas, setIniciativasRecebidas] = useState({})

  const canalCombateRef = useRef(null)
  const inicializouEscudoRef = useRef(false)
  const timerDestaqueRef = useRef(null)

  const [sessao, setSessao] = useState(null)
  const [perfil, setPerfil] = useState(null)
  const [carregandoAuth, setCarregandoAuth] = useState(true)
  const [mostrarAdmin, setMostrarAdmin] = useState(false)
  const [recuperandoSenha, setRecuperandoSenha] = useState(false)

  const ehMestre = perfil?.role === 'MESTRE' || perfil?.role === 'ADMIN'
  const ehAdmin = perfil?.role === 'ADMIN'

  function exibirDestaqueRolagem(novaRolagem) {
    if (!novaRolagem) return
    setRolagemDestaque(novaRolagem)
    if (timerDestaqueRef.current) {
      clearTimeout(timerDestaqueRef.current)
    }
    timerDestaqueRef.current = setTimeout(() => {
      setRolagemDestaque(null)
      timerDestaqueRef.current = null
    }, 5000)
  }

  useEffect(() => {
    return () => {
      if (timerDestaqueRef.current) {
        clearTimeout(timerDestaqueRef.current)
      }
    }
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSessao(session)
      if (session) carregarPerfil(session.user.id)
      else setCarregandoAuth(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setRecuperandoSenha(true)
      }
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

  useEffect(() => {
    if (!perfil) {
      inicializouEscudoRef.current = false
      return
    }

    const podeUsarEscudo = perfil.role === 'MESTRE' || perfil.role === 'ADMIN'
    if (podeUsarEscudo && !inicializouEscudoRef.current) {
      inicializouEscudoRef.current = true
      setModoMestre(true)
    }
  }, [perfil])

  // Banner local: se o realtime não entregar o INSERT, a rolagem nova
  // que entra no feed dispara o destaque do mesmo jeito.
  const ultimaRolagemVistaRef = useRef(null)
  useEffect(() => {
    const nova = rolagens[0]
    if (!nova?.id) return
    if (ultimaRolagemVistaRef.current === null) {
      ultimaRolagemVistaRef.current = nova.id
      return
    }
    if (ultimaRolagemVistaRef.current !== nova.id) {
      ultimaRolagemVistaRef.current = nova.id
      exibirDestaqueRolagem(nova)
    }
  }, [rolagens])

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
        exibirDestaqueRolagem(payload.new)
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'rolagens' }, () => {
        buscarRolagens()
      })
      .subscribe()

    return () => supabase.removeChannel(canal)
  }, [])

  useEffect(() => {
    const canal = supabase
      .channel('combate-iniciativa', {
        config: { broadcast: { self: true } },
      })
      .on('broadcast', { event: 'COMBATE_INICIADO' }, () => {
        setAlertaCombate(true)
      })
      .on('broadcast', { event: 'COMBATE_ENCERRADO' }, () => {
        setAlertaCombate(false)
      })
      .on('broadcast', { event: 'TURNO_ATUAL' }, ({ payload }) => {
        setTurnoFichaId(payload?.fichaId || null)
      })
      .on('broadcast', { event: 'INICIATIVA_ENVIADA' }, ({ payload }) => {
        if (!payload?.fichaId || payload.iniciativa === undefined || payload.iniciativa === null) return
        const valor = Number(payload.iniciativa)
        if (Number.isNaN(valor)) return

        setIniciativasRecebidas((prev) => ({
          ...prev,
          [payload.fichaId]: valor,
        }))
      })
      .subscribe()

    canalCombateRef.current = canal

    return () => {
      supabase.removeChannel(canal)
      canalCombateRef.current = null
    }
  }, [])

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

  async function dispararInicioCombate() {
    setIniciativasRecebidas({})

    if (canalCombateRef.current) {
      await canalCombateRef.current.send({
        type: 'broadcast',
        event: 'COMBATE_INICIADO',
        payload: { mensagem: 'Combate iniciado! Jogadores, rolem sua iniciativa (1d10)!' },
      })
    }

    await supabase.from('rolagens').insert([
      {
        ficha_id: null,
        personagem_nome: 'Mestre',
        tipo_teste: 'Início de Combate',
        dado_rolado: 0,
        alvo: null,
        resultado: 'SUCESSO',
        detalhes: 'Combate iniciado! Jogadores: rolem ou insiram o dado físico de iniciativa (1d10).',
      },
    ])
  }

  async function dispararEncerramentoCombate() {
    setAlertaCombate(false)
    setIniciativasRecebidas({})

    if (canalCombateRef.current) {
      await canalCombateRef.current.send({
        type: 'broadcast',
        event: 'COMBATE_ENCERRADO',
        payload: { mensagem: 'Combate encerrado.' },
      })
    }

    await supabase.from('rolagens').insert([
      {
        ficha_id: null,
        personagem_nome: 'Mestre',
        tipo_teste: 'Fim de Combate',
        dado_rolado: 0,
        alvo: null,
        resultado: 'SUCESSO',
        detalhes: 'Combate encerrado. Iniciativas resetadas para o próximo combate.',
      },
    ])
  }

  async function enviarIniciativa(valor, fisica = false) {
    if (!fichaAtiva) return
    const num = Number(valor)
    if (Number.isNaN(num)) {
      alert('Informe um número válido de iniciativa.')
      return
    }

    setIniciativasRecebidas((prev) => ({
      ...prev,
      [fichaAtiva.id]: num,
    }))

    if (canalCombateRef.current) {
      await canalCombateRef.current.send({
        type: 'broadcast',
        event: 'INICIATIVA_ENVIADA',
        payload: {
          fichaId: fichaAtiva.id,
          iniciativa: num,
          fisica,
        },
      })
    }

    const iniciativaAtual = obterAtributoComPadrao(fichaAtiva, 'iniciativa')

    await supabase.from('rolagens').insert([
      {
        ficha_id: fichaAtiva.id,
        personagem_nome: fichaAtiva.nome,
        tipo_teste: fisica ? 'Iniciativa Física' : 'Iniciativa (1d10)',
        dado_rolado: num,
        alvo: null,
        resultado: 'SUCESSO',
        detalhes: `${fisica ? 'Dado físico' : 'Rolagem 1d10'}: ${num} (INI ${iniciativaAtual})`,
      },
    ])

    setIniciativaFisicaInput('')
    setAlertaCombate(false)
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
    const ocultaInicial = tipoFinal === 'CRIATURA' || tipoFinal === 'MINION'

    const { error } = await supabase
      .from('fichas')
      .insert([{
        nome: novoNome,
        tipo: tipoFinal,
        oculta: ocultaInicial,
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
    const { error } = await supabase
      .from('fichas')
      .update({ [campo]: valor })
      .eq('id', fichaAtiva.id)

    if (error) {
      console.error(`Erro ao atualizar ${campo}:`, error)
      alert(`Erro ao salvar ${campo}: ` + error.message)
      return
    }

    setFichaAtiva((prev) => (prev ? { ...prev, [campo]: valor } : prev))
  }

  async function atualizarAtributo(attrKey, valorDigitado) {
    if (!fichaAtiva) return
    const ehFixo = attrKey === 'vitalidade' || attrKey === 'mana' || attrKey === 'iniciativa'
    const semLimiteMaximo = ehFixo || fichaAtiva.tipo === 'CRIATURA' || fichaAtiva.tipo === 'MINION'
    let valor = Math.max(1, Number(valorDigitado) || 1)

    if (!semLimiteMaximo && valor > 18) valor = 18

    const campos = { [attrKey]: valor }

    if (attrKey === 'vitalidade') {
      campos.hp_max = valor * 5
      if (fichaAtiva.hp_atual > campos.hp_max) campos.hp_atual = campos.hp_max
    }
    if (attrKey === 'mana') {
      campos.pm_max = valor * 5
      if (fichaAtiva.pm_atual > campos.pm_max) campos.pm_atual = campos.pm_max
    }
    if (attrKey === 'destreza' || attrKey === 'percepcao') {
      const fichaProjetada = { ...fichaAtiva, ...campos }
      campos.iniciativa = calcularIniciativaBase(fichaProjetada)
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

  async function rolarIniciativaAtributo() {
    if (!fichaAtiva) return
    const valorIni = obterAtributoComPadrao(fichaAtiva, 'iniciativa')
    const dado = Math.floor(Math.random() * 10) + 1
    const total = dado + valorIni

    await supabase.from('rolagens').insert([{
      ficha_id: fichaAtiva.id,
      personagem_nome: fichaAtiva.nome,
      tipo_teste: 'Iniciativa (1d10 + INI)',
      dado_rolado: total,
      alvo: valorIni,
      resultado: 'SUCESSO',
      detalhes: `1d10 (${dado}) + Iniciativa (${valorIni}) = ${total}`
    }])
  }

  async function rolarAtributo(attrKey, attrLabel) {
    if (!fichaAtiva) return
    const valorAttr = obterAtributoComPadrao(fichaAtiva, attrKey)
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

  if (carregandoAuth) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center text-sm">
        Carregando mesa...
      </div>
    )
  }

  if (!sessao && !recuperandoSenha) {
    return <TelaLogin />
  }

  const mostrarFeedMesa = Boolean(fichaAtiva) || (ehMestre && modoMestre)
  const ehCriaturaAtiva = fichaAtiva?.tipo === 'CRIATURA'

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 overflow-x-hidden">
      <div className="px-3 py-4 sm:p-4 max-w-4xl mx-auto min-w-0">
        <header className="flex flex-col gap-3 border-b border-slate-800 pb-4 mb-5">
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-amber-400 flex items-center gap-2 min-w-0">
              <Dices className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" />
              <span className="truncate">Conto dos Seis</span>
            </h1>

            {fichaAtiva && (
              <button
                type="button"
                onClick={() => setFichaAtiva(null)}
                className="flex items-center gap-1 text-xs sm:text-sm bg-slate-800 hover:bg-slate-700 px-2.5 sm:px-3 py-1.5 rounded-lg shrink-0"
              >
                <ArrowLeft className="w-4 h-4" /> Fichas
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {ehMestre && (
              <button
                type="button"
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

            <button
              type="button"
              onClick={() => setTemaClaro(!temaClaro)}
              className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700"
              title="Alternar tema claro/escuro"
            >
              {temaClaro ? '🌙 Escuro' : '☀️ Claro'}
            </button>

            {(ehMestre || fichaAtiva) && (
            <button
              type="button"
              onClick={() => setMostrarMapa(true)}
              className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700"
              title="Abrir mapa hexagonal da mesa"
            >
              🗺️ Mapa
            </button>
            )}

            <button
              type="button"
              onClick={() => setMostrarManual(true)}
              className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 flex items-center gap-1"
              title="Consultar Manual de Regras"
            >
              <BookOpen className="w-3.5 h-3.5" /> Regras
            </button>

            {ehAdmin && (
              <button
                type="button"
                onClick={() => setMostrarAdmin(true)}
                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 flex items-center gap-1"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Usuários
              </button>
            )}

            <button
              type="button"
              onClick={() => supabase.auth.signOut()}
              className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/60 text-slate-300 flex items-center gap-1"
              title={`Logado como ${perfil?.nome} (${perfil?.role})`}
            >
              <LogOut className="w-3.5 h-3.5" /> Sair
            </button>
          </div>
        </header>

        {alertaCombate && (
          <div className="mb-4 bg-orange-500/15 border border-orange-400 text-orange-200 rounded-xl p-3 flex items-center justify-between gap-2 text-xs">
            <span>
              <strong>Combate iniciado!</strong> Abra sua ficha e role sua iniciativa (1d10) ou informe seu dado físico.
            </span>
            <button
              type="button"
              onClick={() => setAlertaCombate(false)}
              className="px-2.5 py-1 rounded bg-orange-500 text-slate-950 font-bold shrink-0"
            >
              OK
            </button>
          </div>
        )}

        {modoMestre && !fichaAtiva ? (
          <EscudoMestre
            fichas={fichas}
            aoAbrirFicha={(ficha) => setFichaAtiva(ficha)}
            iniciativasRecebidas={iniciativasRecebidas}
            onIniciarCombate={dispararInicioCombate}
            onEncerrarCombate={dispararEncerramentoCombate}
          />
        ) : !fichaAtiva ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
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

            <form onSubmit={criarFicha} className="bg-slate-900 p-3.5 sm:p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder={ehMestre ? 'Nome do Personagem, NPC, Criatura ou Minion...' : 'Nome do seu Personagem...'}
                value={novoNome}
                onChange={(e) => setNovoNome(e.target.value)}
                className="flex-1 min-w-0 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-400"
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
                  <option value="MINION">Minion</option>
                </select>
              )}
              <button type="submit" className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-4 py-2 rounded-lg flex items-center justify-center gap-1 text-sm shrink-0">
                <Plus className="w-4 h-4" /> Criar Ficha
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
                    className={`bg-slate-900 hover:bg-slate-800/80 border p-4 rounded-xl cursor-pointer transition min-w-0 ${ficha.oculta ? 'border-amber-500/40 opacity-80' : 'border-slate-800'
                      }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <h2 className="text-lg font-bold flex items-center gap-2 flex-wrap">
                          <span className="truncate">{ficha.nome}</span>
                          {ficha.oculta && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold shrink-0">
                              Oculta
                            </span>
                          )}
                        </h2>
                        <p className="text-xs text-slate-400 truncate">{ficha.raca} • {ficha.classe} • Nível {ficha.nivel}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {ehMestre && (
                          <>
                            <button
                              type="button"
                              onClick={(e) => alternarOculta(e, ficha)}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                              title={ficha.oculta ? 'Mostrar para jogadores' : 'Ocultar dos jogadores'}
                            >
                              {ficha.oculta ? <EyeOff className="w-3.5 h-3.5 text-amber-400" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>
                            <button
                              type="button"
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
                    <div className="flex flex-wrap gap-3.5 mt-3 text-xs">
                      <span className="text-rose-400 flex items-center gap-1"><Heart className="w-3.5 h-3.5" /> {ficha.hp_atual}/{ficha.hp_max}</span>
                      <span className="text-sky-400 flex items-center gap-1"><Sparkles className="w-3.5 h-3.5" /> {ficha.pm_atual}/{ficha.pm_max}</span>
                      <span className="text-slate-300 flex items-center gap-1"><Shield className="w-3.5 h-3.5" /> RD {ficha.armadura_total}</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5 min-w-0">
            {fichaAtiva.tipo === 'JOGADOR' && (
              <div className="bg-slate-900 border border-amber-500/30 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                <div className="flex items-center gap-2 flex-wrap">
                  <Swords className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="font-bold text-amber-300">Iniciativa do Jogador</span>
                  <span className="text-slate-400">(INI {obterAtributoComPadrao(fichaAtiva, 'iniciativa')})</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const iniAtual = obterAtributoComPadrao(fichaAtiva, 'iniciativa')
                      enviarIniciativa((Math.floor(Math.random() * 10) + 1) + iniAtual, false)
                    }}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1"
                  >
                    <Dices className="w-3.5 h-3.5" /> Rolar Iniciativa (1d10)
                  </button>

                  <div className="flex items-center gap-1.5 flex-1 sm:flex-initial">
                    <input
                      type="number"
                      min="1"
                      max="10"
                      placeholder="Dado físico"
                      value={iniciativaFisicaInput}
                      onChange={(e) => setIniciativaFisicaInput(e.target.value)}
                      className="w-full sm:w-24 min-w-0 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-center font-bold text-emerald-300 focus:border-emerald-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => enviarIniciativa(iniciativaFisicaInput, true)}
                      className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-2.5 py-1.5 rounded-lg shrink-0"
                    >
                      Enviar Físico
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Status Rápidos */}
            <div className="bg-slate-900 border border-slate-800 p-3.5 sm:p-4 rounded-xl space-y-3.5 min-w-0">
              <div className="flex flex-wrap justify-between items-start gap-2.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <AvatarFicha ficha={fichaAtiva} aoAtualizarFicha={(campos) => setFichaAtiva((prev) => ({ ...prev, ...campos }))} />
                    <h2 className="text-xl font-bold truncate">{fichaAtiva.nome}</h2>
                  </div>
                  <p className="text-xs text-slate-400">{fichaAtiva.raca} • {fichaAtiva.classe} • Nível {fichaAtiva.nivel}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5 text-xs bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-lg">
                    <Flame className={`w-4 h-4 ${fichaAtiva.desgaste >= 4 ? 'text-red-500' : 'text-orange-400'}`} />
                    <span>Desgaste:</span>
                    <button type="button" onClick={() => atualizarCampo('desgaste', Math.max(0, fichaAtiva.desgaste - 1))} className="px-2 py-0.5 bg-slate-800 rounded font-bold">-</button>
                    <span className="font-bold min-w-[1rem] text-center">{fichaAtiva.desgaste}</span>
                    <button type="button" onClick={() => atualizarCampo('desgaste', fichaAtiva.desgaste + 1)} className="px-2 py-0.5 bg-slate-800 rounded font-bold">+</button>
                  </div>

                  {ehMestre && (
                    <button
                      type="button"
                      onClick={() => excluirFicha(fichaAtiva)}
                      className="text-xs px-2.5 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/80 border border-rose-800/60 text-rose-300 flex items-center gap-1 transition"
                      title="Excluir esta ficha"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Excluir
                    </button>
                  )}
                </div>
              </div>

              {!ehCriaturaAtiva && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 flex items-center justify-between gap-2 min-w-0">
                    <span className="text-[11px] text-slate-400 font-semibold shrink-0">Peso</span>
                    <input
                      key={`peso-${fichaAtiva.id}-${fichaAtiva.peso ?? ''}`}
                      type="text"
                      placeholder="Ex: 72 kg"
                      defaultValue={fichaAtiva.peso ?? ''}
                      onBlur={(e) => atualizarCampo('peso', e.target.value.trim() || null)}
                      onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
                      className="w-full max-w-[7.5rem] min-w-0 bg-transparent text-right font-semibold text-slate-200 focus:border-b focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 flex items-center justify-between gap-2 min-w-0">
                    <span className="text-[11px] text-slate-400 font-semibold shrink-0">Altura</span>
                    <input
                      key={`altura-${fichaAtiva.id}-${fichaAtiva.altura ?? ''}`}
                      type="text"
                      placeholder="Ex: 1,78 m"
                      defaultValue={fichaAtiva.altura ?? ''}
                      onBlur={(e) => atualizarCampo('altura', e.target.value.trim() || null)}
                      onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
                      className="w-full max-w-[7.5rem] min-w-0 bg-transparent text-right font-semibold text-slate-200 focus:border-b focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 flex items-center justify-between gap-2 min-w-0">
                    <span className="text-[11px] text-slate-400 font-semibold shrink-0">Idade</span>
                    <input
                      key={`idade-${fichaAtiva.id}-${fichaAtiva.idade ?? ''}`}
                      type="number"
                      min="0"
                      placeholder="Anos"
                      defaultValue={fichaAtiva.idade ?? ''}
                      onBlur={(e) => {
                        const val = e.target.value.trim()
                        atualizarCampo('idade', val === '' ? null : Math.max(0, Number(val) || 0))
                      }}
                      onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
                      className="w-20 min-w-0 bg-transparent text-right font-semibold text-slate-200 focus:border-b focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {fichaAtiva.desgaste >= 4 && (
                <div className="text-xs bg-red-950/60 border border-red-800 text-red-300 p-2 rounded-lg">
                  Atenção: 4+ marcadores de Desgaste (-2 em Resistência e sem ações comuns).
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* HP */}
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 min-w-0">
                  <div className="text-xs text-rose-400 font-semibold mb-1.5">Vida (HP)</div>
                  <div className="flex items-center justify-between gap-2">
                    <button type="button" onClick={() => atualizarCampo('hp_atual', Math.max(0, fichaAtiva.hp_atual - 1))} className="px-3 py-1.5 bg-slate-800 rounded font-bold shrink-0">-</button>
                    <div className="flex items-center justify-center gap-1.5 min-w-0">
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
                        className="w-16 bg-slate-900 border border-slate-700 rounded px-1.5 py-1 text-center font-bold text-rose-400 focus:border-rose-400 focus:outline-none"
                      />
                      <span className="text-slate-500 text-xs">/</span>
                      <span className="text-slate-300 text-xs font-semibold">{fichaAtiva.hp_max}</span>
                    </div>
                    <button type="button" onClick={() => atualizarCampo('hp_atual', Math.min(fichaAtiva.hp_max, fichaAtiva.hp_atual + 1))} className="px-3 py-1.5 bg-slate-800 rounded font-bold shrink-0">+</button>
                  </div>
                </div>

                {/* Mana */}
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 min-w-0">
                  <div className="text-xs text-sky-400 font-semibold mb-1.5">Mana (PM)</div>
                  <div className="flex items-center justify-between gap-2">
                    <button type="button" onClick={() => atualizarCampo('pm_atual', Math.max(0, fichaAtiva.pm_atual - 1))} className="px-3 py-1.5 bg-slate-800 rounded font-bold shrink-0">-</button>
                    <div className="flex items-center justify-center gap-1.5 min-w-0">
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
                        className="w-16 bg-slate-900 border border-slate-700 rounded px-1.5 py-1 text-center font-bold text-sky-400 focus:border-sky-400 focus:outline-none"
                      />
                      <span className="text-slate-500 text-xs">/</span>
                      <span className="text-slate-300 text-xs font-semibold">{fichaAtiva.pm_max}</span>
                    </div>
                    <button type="button" onClick={() => atualizarCampo('pm_atual', Math.min(fichaAtiva.pm_max, fichaAtiva.pm_atual + 1))} className="px-3 py-1.5 bg-slate-800 rounded font-bold shrink-0">+</button>
                  </div>
                </div>
              </div>
            </div>

            {!ehCriaturaAtiva && <PainelSobrevivencia ficha={fichaAtiva} />}

            {/* Atributos e Régua de Dificuldade */}
            <div className="space-y-4">
              {ehCriaturaAtiva && (
                <p className="text-xs text-amber-200/90 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2">
                  Atributos não informados na ficha da criatura assumem <strong>9</strong> por padrão.
                </p>
              )}

              <div className="flex items-center gap-2 text-xs flex-wrap">
                <span className="text-slate-400">Dificuldade do teste:</span>
                {[
                  { label: 'Comum', val: 0 },
                  { label: 'Difícil (-2)', val: -2 },
                  { label: 'Extrema (-4)', val: -4 },
                ].map((d) => (
                  <button
                    key={d.val}
                    type="button"
                    onClick={() => setDificuldade(d.val)}
                    className={`px-3 py-1.5 rounded-lg font-medium ${dificuldade === d.val ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                      }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3">
                {ATRIBUTOS_TESTAVEIS.map(({ key, label, fixo }) => {
                  const valor = obterAtributoComPadrao(fichaAtiva, key)
                  return (
                    <div
                      key={key}
                      className={`bg-slate-900 border rounded-xl p-3 flex flex-col items-center gap-2 min-w-0 ${fixo ? 'border-slate-700/80 bg-slate-900/60' : 'border-slate-800'
                        }`}
                    >
                      <span className="text-xs font-semibold text-slate-400">{label}</span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => atualizarAtributo(key, valor - 1)}
                          className="text-xs px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded font-bold"
                        >
                          -
                        </button>
                        <input
                          key={`${key}-${valor}`}
                          type="number"
                          min="1"
                          max={fixo || fichaAtiva.tipo === 'CRIATURA' || fichaAtiva.tipo === 'MINION' ? undefined : 18}
                          defaultValue={valor}
                          onBlur={(e) => atualizarAtributo(key, e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
                          className="w-12 sm:w-14 bg-slate-950 border border-slate-700 rounded-lg py-1 text-center text-sm sm:text-base font-bold text-slate-100 focus:border-amber-400 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => atualizarAtributo(key, valor + 1)}
                          className="text-xs px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded font-bold"
                        >
                          +
                        </button>
                      </div>

                      {fixo ? (
                        <span className="text-[11px] text-slate-400 font-medium text-center">
                          {key === 'vitalidade' ? `HP Máx: ${valor * 5}` : `PM Máx: ${valor * 5}`}
                        </span>
                      ) : key === 'iniciativa' ? (
                        <div className="w-full space-y-1">
                          <button
                            type="button"
                            onClick={rolarIniciativaAtributo}
                            className="w-full text-xs bg-amber-500/15 hover:bg-amber-500/30 text-amber-400 py-1.5 rounded-lg font-semibold"
                          >
                            Rolar 1d10 + {valor}
                          </button>
                          <span className="block text-[10px] text-slate-400 text-center">
                            Média DES/PER: {calcularIniciativaBase(fichaAtiva)}
                          </span>
                        </div>
                      ) : (
                        <button
                          type="button"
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

            {ehCriaturaAtiva ? (
              <FichaCriaturaDetalhes
                ficha={fichaAtiva}
                onAtualizarDetalhes={(novosDetalhes) =>
                  setFichaAtiva((prev) => ({ ...prev, detalhes_criatura: novosDetalhes }))
                }
              />
            ) : (
              <>
                <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-6 gap-1.5 bg-slate-900 p-1.5 rounded-xl border border-slate-800">
                  {[
                    { id: 'CLASSE', label: 'Classe' },
                    { id: 'EQUIPAMENTOS', label: 'Equip.' },
                    { id: 'INVENTARIO', label: 'Inventário' },
                    { id: 'MAGIAS', label: 'Magias' },
                    { id: 'PERICIAS', label: 'Perícias' },
                    { id: 'ANOTACOES', label: 'Notas' }
                  ].map((aba) => (
                    <button
                      key={aba.id}
                      type="button"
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
                {abaAtiva === 'CLASSE' && (
                  <PainelClasseLevelUp
                    ficha={fichaAtiva}
                    aoAtualizarFicha={(campos) => setFichaAtiva((prev) => ({ ...prev, ...campos }))}
                  />
                )}
              </>
            )}
          </div>
        )}

        {mostrarFeedMesa && (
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
                  type="button"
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
                    <div key={r.id} className="bg-slate-900 border border-slate-800 px-3 py-2 rounded-lg flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <span className="font-bold text-slate-200">{r.personagem_nome}</span>
                        <span className="text-slate-400"> rolou {r.tipo_teste}</span>
                        <p className="text-[11px] text-slate-500 truncate">{r.detalhes}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-base font-bold bg-slate-950 px-2.5 py-1 rounded border border-slate-700">{r.dado_rolado}</span>
                        <span className={`font-bold px-2 py-0.5 rounded ${estiloResultadoBadge(r.resultado)}`}>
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

        {rolagemDestaque && (() => {
          const tipoTesteStr = String(rolagemDestaque.tipo_teste || '')
          const dadoStr = String(rolagemDestaque.dado_rolado ?? '')

          const ehAcaoMagia =
            tipoTesteStr.toLowerCase().startsWith('magia:') || / pm /i.test(dadoStr)
          const ehAcaoDano =
            tipoTesteStr.toLowerCase().startsWith('dano arma/item:') ||
            tipoTesteStr.toLowerCase().startsWith('ataque:')

          const ehCritico = !ehAcaoMagia && !ehAcaoDano && rolagemDestaque.resultado === 'CRITICO'
          const ehErroCritico =
            !ehAcaoMagia && !ehAcaoDano && rolagemDestaque.resultado === 'ERRO_CRITICO'
          const temAnimacaoExtra = ehCritico || ehErroCritico

          const estiloContainer = ehAcaoMagia
            ? 'bg-slate-900/95 border-sky-400 shadow-sky-500/20'
            : ehAcaoDano
            ? 'bg-slate-900/95 border-amber-400/90 shadow-amber-500/20'
            : estiloBannerDestaque(rolagemDestaque.resultado)

          const tituloBanner = ehAcaoMagia
            ? 'Magia Conjuração / PM na Mesa'
            : ehAcaoDano
            ? 'Dano Calculado na Mesa'
            : ehCritico
            ? 'Acerto Crítico na Mesa!'
            : ehErroCritico
            ? 'Erro Crítico na Mesa!'
            : 'Nova Rolagem na Mesa'

          const badgeTexto = ehAcaoMagia
            ? 'CONSUMO PM'
            : ehAcaoDano
            ? 'DANO'
            : String(rolagemDestaque.resultado || '').replace('_', ' ')

          const badgeEstilo = ehAcaoMagia
            ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
            : ehAcaoDano
            ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
            : estiloResultadoBadge(rolagemDestaque.resultado)

          return (
            <div
              key={
                rolagemDestaque.id ??
                `${rolagemDestaque.personagem_nome}-${rolagemDestaque.dado_rolado}-${rolagemDestaque.tipo_teste}`
              }
              className={`fixed bottom-4 right-4 z-[200] max-w-sm w-[calc(100vw-2rem)] border-2 rounded-2xl p-3.5 shadow-2xl backdrop-blur-md transition-all duration-300 ${estiloContainer} ${
                ehCritico ? 'ring-2 ring-amber-400/70 critico-pop' : ''
              } ${ehErroCritico ? 'ring-2 ring-red-500/80 critico-shake' : ''}`}
            >
              <style>{`
                @keyframes criticoPop {
                  0% { transform: scale(0.92); }
                  50% { transform: scale(1.04); }
                  100% { transform: scale(1); }
                }
                @keyframes criticoShake {
                  0%, 100% { transform: translateX(0); }
                  20% { transform: translateX(-6px); }
                  40% { transform: translateX(6px); }
                  60% { transform: translateX(-4px); }
                  80% { transform: translateX(4px); }
                }
                .critico-pop {
                  animation: criticoPop 0.45s ease-out;
                }
                .critico-shake {
                  animation: criticoShake 0.45s ease-in-out;
                }
              `}</style>

              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider ${
                        ehAcaoMagia
                          ? 'text-sky-300'
                          : ehErroCritico
                          ? 'text-red-300 animate-pulse'
                          : 'text-amber-300'
                      }`}
                    >
                      {tituloBanner}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${badgeEstilo} ${
                        temAnimacaoExtra ? 'animate-pulse' : ''
                      }`}
                    >
                      {badgeTexto}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-100 truncate">
                    {rolagemDestaque.personagem_nome}{' '}
                    <span className="font-normal text-slate-300">• {rolagemDestaque.tipo_teste}</span>
                  </p>
                  {rolagemDestaque.detalhes && (
                    <p className="text-[11px] text-slate-300/90 leading-snug">
                      {rolagemDestaque.detalhes}
                    </p>
                  )}
                </div>

                <div className="flex items-start gap-2 shrink-0">
                  <span
                    className={`dice-rolling inline-block text-lg font-black bg-slate-950/90 border border-slate-700 px-2.5 py-1 rounded-xl ${
                      ehAcaoMagia
                        ? 'text-sky-300 border-sky-500/50'
                        : ehErroCritico
                        ? 'text-red-400 border-red-500/60'
                        : ehCritico
                        ? 'text-amber-300 border-amber-400/60 animate-bounce'
                        : 'text-amber-300'
                    }`}
                  >
                    {rolagemDestaque.dado_rolado}
                  </span>
                  <button
                    type="button"
                    onClick={() => setRolagemDestaque(null)}
                    className="p-1 text-slate-400 hover:text-white rounded-lg"
                    title="Fechar destaque"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )
        })()}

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

        {mostrarMapa && (<MapaHex aoFechar={() => setMostrarMapa(false)} fichas={fichas} somenteLeitura={!ehMestre} meuPersonagem={fichaAtiva ? { id: fichaAtiva.id, nome: fichaAtiva.nome, avatar: fichaAtiva.avatar_url } : null} emCombate={alertaCombate} fichaCompacta={fichaAtiva}
            feedRolagens={rolagens.slice(0, 8)}
            fichaCompleta={fichaAtiva ? <FichaGaveta ficha={fichaAtiva} aoAtualizarFicha={(campos) => setFichaAtiva((prev) => ({ ...prev, ...campos }))} aoEnviarIniciativa={enviarIniciativa} aoRolarAtributo={rolarAtributo} ehMeuTurno={turnoFichaId === fichaAtiva.id} iniciativaBase={obterAtributoComPadrao(fichaAtiva, 'iniciativa')} /> : null}
            escudoCompleto={ehMestre ? (
              <EscudoMestre fichas={fichas} aoAbrirFicha={(ficha) => { setFichaAtiva(ficha); setMostrarMapa(false) }}
                iniciativasRecebidas={iniciativasRecebidas}
                onIniciarCombate={dispararInicioCombate} onEncerrarCombate={dispararEncerramentoCombate} />
            ) : null} />)}

        {mostrarManual && (
          <ManualRegras aoFechar={() => setMostrarManual(false)} />
        )}

        {recuperandoSenha && (
          <TelaRedefinicaoSenha
            aoConcluir={async () => {
              // O link de recuperação cria uma sessão; encerra para forçar
              // o login com a nova senha em vez de cair direto na mesa.
              setRecuperandoSenha(false)
              await supabase.auth.signOut()
            }}
            aoCancelar={async () => {
              setRecuperandoSenha(false)
              await supabase.auth.signOut()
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