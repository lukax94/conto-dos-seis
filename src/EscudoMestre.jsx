import AvatarFicha from './AvatarFicha'
import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import {
  Heart, Sparkles, Flame, Eye, EyeOff,
  Swords, Dices, SkipForward, Trash2, ExternalLink, Plus, Users,
  Megaphone, Hand, Square, Skull, ShieldAlert, CheckSquare, ChevronRight
} from 'lucide-react'

const CHAVE_ESTADO_COMBATE = 'conto_dos_seis_combate_mestre_v1'

const MAPA_ATRIBUTOS = {
  forca: 'forca',
  força: 'forca',
  destreza: 'destreza',
  habilidade: 'habilidade',
  vitalidade: 'vitalidade',
  resistencia: 'resistencia',
  resistência: 'resistencia',
  inteligencia: 'inteligencia',
  inteligência: 'inteligencia',
  percepcao: 'percepcao',
  percepção: 'percepcao',
  mira: 'mira',
  mana: 'mana',
  magia: 'magia',
  fe: 'fe',
  fé: 'fe',
  carisma: 'carisma',
}

function carregarEstadoCombateSalvo() {
  try {
    const bruto = window.localStorage.getItem(CHAVE_ESTADO_COMBATE)
    if (!bruto) return null
    const parsed = JSON.parse(bruto)
    if (!parsed || typeof parsed !== 'object') return null

    return {
      combate: Array.isArray(parsed.combate) ? parsed.combate : [],
      turnoIndex: Number.isInteger(parsed.turnoIndex) ? parsed.turnoIndex : 0,
      rodada: Number.isInteger(parsed.rodada) && parsed.rodada > 0 ? parsed.rodada : 1,
      combateIniciado: Boolean(parsed.combateIniciado),
    }
  } catch {
    return null
  }
}

function normalizarDetalhesCriatura(raw) {
  if (!raw || typeof raw !== 'object') {
    return { partes: [], acoes: [], tracos: [], ordemRodada: [], descricao: '' }
  }
  return {
    descricao: raw.descricao ?? '',
    partes: Array.isArray(raw.partes) ? raw.partes : [],
    acoes: Array.isArray(raw.acoes) ? raw.acoes : [],
    tracos: Array.isArray(raw.tracos) ? raw.tracos : [],
    ordemRodada: Array.isArray(raw.ordemRodada) ? raw.ordemRodada : [],
  }
}

function avaliarRolagem1d10(valorBase, bonus = 0) {
  const total = Math.max(1, (Number(valorBase) || 9) + (Number(bonus) || 0))
  const metadeExata = total / 2
  const alvoInteiro = Math.floor(metadeExata)
  const dado = Math.floor(Math.random() * 10) + 1

  let resultado = 'FALHA'
  let detalhes = `Total ${total} • Alvo: ≤ ${metadeExata}`

  if (dado === 1) {
    resultado = 'CRITICO'
    detalhes = `Acerto Crítico! (Total ${total})`
  } else if (dado === 10) {
    resultado = 'ERRO_CRITICO'
    detalhes = `Erro Crítico! (Total ${total})`
  } else if (dado <= alvoInteiro) {
    resultado = 'SUCESSO'
  } else if (metadeExata % 1 !== 0 && dado === Math.ceil(metadeExata)) {
    const desempate = Math.floor(Math.random() * 10) + 1
    resultado = desempate <= 5 ? 'SUCESSO' : 'FALHA'
    detalhes = `Valor quebrado (${metadeExata})! Desempate: ${desempate} (≤ 5)`
  }

  return { dado, alvo: alvoInteiro, resultado, detalhes }
}

function rolarExpressaoDano(expressao) {
  if (expressao === undefined || expressao === null || expressao === '') return null

  if (typeof expressao === 'number' && !Number.isNaN(expressao)) {
    return { total: expressao, resumo: `Dano: ${expressao}` }
  }

  if (typeof expressao === 'object') {
    const valores = Object.values(expressao).filter(
      (v) => typeof v === 'string' || typeof v === 'number'
    )
    return rolarExpressaoDano(valores.join(' '))
  }

  if (typeof expressao !== 'string') return null

  const matchDado = expressao.match(/(\d+)\s*d\s*(\d+)(?:\s*([+-])\s*(\d+))?/i)
  if (matchDado) {
    const qtd = Math.min(20, Math.max(1, parseInt(matchDado[1], 10)))
    const faces = Math.min(100, Math.max(2, parseInt(matchDado[2], 10)))
    const sinal = matchDado[3] === '-' ? -1 : 1
    const mod = matchDado[4] ? sinal * parseInt(matchDado[4], 10) : 0

    let soma = 0
    const rolagens = []
    for (let i = 0; i < qtd; i++) {
      const r = Math.floor(Math.random() * faces) + 1
      rolagens.push(r)
      soma += r
    }
    const total = soma + mod
    const dadoBaseStr = `${qtd}d${faces}${mod ? (mod > 0 ? `+${mod}` : mod) : ''}`

    return {
      total,
      resumo: `${dadoBaseStr}: [${rolagens.join('+')}]${mod ? (mod > 0 ? `+${mod}` : mod) : ''} = ${total}`,
    }
  }

  const matchDanoRotulado =
    expressao.match(/dano\s*[:=]?\s*([+-]?\d+(?:[.,]\d+)?)/i) ||
    expressao.match(/([+-]?\d+(?:[.,]\d+)?)\s*(?:de\s+)?dano/i)

  if (matchDanoRotulado) {
    const num = Number(matchDanoRotulado[1].replace(',', '.'))
    if (!Number.isNaN(num)) {
      return { total: num, resumo: `Dano: ${num}` }
    }
  }

  return null
}

function extrairCustoPm(item) {
  const chavesDiretas = [
    item?.custoPm,
    item?.custo_pm,
    item?.custo,
    item?.pm,
    item?.custoMana,
    item?.custo_mana,
    item?.pmCusto,
    item?.pm_custo,
    item?.gastoPm,
    item?.gasto_pm,
    item?.gasto,
    item?.mana,
  ]

  for (const direto of chavesDiretas) {
    if (direto !== undefined && direto !== null && direto !== '') {
      const limpo = String(direto).replace(',', '.').trim()
      const matchNum = limpo.match(/-?\d+(?:\.\d+)?/)
      if (matchNum) {
        const valor = Math.max(0, Number(matchNum[0]) || 0)
        return { temCusto: true, valor, raw: direto }
      }
    }
  }

  const textoBusca = [
    item?.detalhes,
    item?.descricao,
    item?.efeito,
    item?.observacoes,
    item?.resumo,
  ]
    .filter((v) => typeof v === 'string')
    .join(' ')

  const matchTexto =
    textoBusca.match(/(\d+)\s*pm\b/i) ||
    textoBusca.match(/(\d+)\s*(?:pontos?\s+de\s+)?mana\b/i) ||
    textoBusca.match(/custa\s*(\d+)/i)

  if (matchTexto) {
    const valor = Math.max(0, parseInt(matchTexto[1], 10) || 0)
    return { temCusto: true, valor, raw: matchTexto[1] }
  }

  return { temCusto: false, valor: 0, raw: null }
}

export default function EscudoMestre({
  fichas,
  aoAbrirFicha,
  iniciativasRecebidas = {},
  onIniciarCombate,
  onEncerrarCombate,
}) {
  const estadoSalvo = carregarEstadoCombateSalvo()

  const [filtroTipo, setFiltroTipo] = useState('TODOS')
  const [qtdMinion, setQtdMinion] = useState(3)

  // Estado persistido do Rastreador de Iniciativa: [{ fichaId, iniciativa, quantidade }]
  const [combate, setCombate] = useState(() => estadoSalvo?.combate ?? [])
  const [turnoIndex, setTurnoIndex] = useState(() => estadoSalvo?.turnoIndex ?? 0)
  const [rodada, setRodada] = useState(() => estadoSalvo?.rodada ?? 1)
  const [combateIniciado, setCombateIniciado] = useState(() => estadoSalvo?.combateIniciado ?? false)

  // Resumo carregado sob demanda quando o turno cai em um NPC
  const [dadosNpcTurno, setDadosNpcTurno] = useState({
    carregando: false,
    equipamentos: [],
    pericias: [],
    magias: [],
  })

  const fichasFiltradas = fichas.filter((f) =>
    filtroTipo === 'TODOS' ? true : f.tipo === filtroTipo
  )

  function obterFichaPorId(fichaId) {
    return fichas.find((f) => f.id === fichaId)
  }

  const itemTurnoAtual = combateIniciado && combate.length > 0 ? combate[turnoIndex] : null
  const fichaTurnoAtual = itemTurnoAtual ? obterFichaPorId(itemTurnoAtual.fichaId) : null

  useEffect(() => {
    if (!combateIniciado || !itemTurnoAtual) return
    const canal = supabase.channel('combate-iniciativa')
    canal.send({ type: 'broadcast', event: 'TURNO_ATUAL', payload: { fichaId: itemTurnoAtual.fichaId } })
  }, [combateIniciado, itemTurnoAtual?.fichaId])
  const mostrarPainelTurnoUnitario =
    Boolean(combateIniciado && fichaTurnoAtual && fichaTurnoAtual.tipo !== 'JOGADOR')

  // Persiste o estado do combate para sobreviver à navegação ao abrir e voltar de fichas
  useEffect(() => {
    try {
      window.localStorage.setItem(
        CHAVE_ESTADO_COMBATE,
        JSON.stringify({
          combate,
          turnoIndex,
          rodada,
          combateIniciado,
        })
      )
    } catch (err) {
      console.warn('Não foi possível salvar estado do combate no localStorage:', err)
    }
  }, [combate, turnoIndex, rodada, combateIniciado])

  // Mantém o rastreador sincronizado apenas quando fichas estiverem carregadas e alguma for removida
  useEffect(() => {
    if (!Array.isArray(fichas) || fichas.length === 0) return

    setCombate((prev) => {
      if (prev.length === 0) return prev
      const idsExistentes = new Set(fichas.map((f) => f.id))
      const filtrada = prev.filter((c) => idsExistentes.has(c.fichaId))
      if (filtrada.length !== prev.length) {
        setTurnoIndex((idx) => (filtrada.length === 0 ? 0 : Math.min(idx, filtrada.length - 1)))
      }
      return filtrada
    })
  }, [fichas])

  // Sincroniza iniciativas recebidas via broadcast do App.jsx
  useEffect(() => {
    const entradas = Object.entries(iniciativasRecebidas)
    if (entradas.length === 0) return

    setCombate((prev) => {
      const atualId = prev[turnoIndex]?.fichaId
      const proxima = [...prev]

      for (const [fichaId, valor] of entradas) {
        const fichaExiste = fichas.some((f) => f.id === fichaId)
        if (!fichaExiste) continue

        const idx = proxima.findIndex((c) => c.fichaId === fichaId)
        if (idx >= 0) {
          proxima[idx] = { ...proxima[idx], iniciativa: valor }
        } else {
          proxima.push({ fichaId, iniciativa: valor, quantidade: 1 })
        }
      }

      return aplicarOrdenacaoMantendoTurno(proxima, atualId)
    })
  }, [iniciativasRecebidas, fichas])

  // Busca inventário/armas, perícias e magias vinculadas especificamente ao NPC
  useEffect(() => {
    let ativo = true

    async function buscarVinculadosPorColuna(tabela, fichaId) {
      for (const coluna of ['ficha_id', 'personagem_id']) {
        const { data, error } = await supabase
          .from(tabela)
          .select('*')
          .eq(coluna, fichaId)

        if (!error && Array.isArray(data) && data.length > 0) {
          return data
        }
      }
      return []
    }

    async function buscarPorIdsNaFicha(tabela, ids) {
      if (!Array.isArray(ids) || ids.length === 0) return []
      const { data, error } = await supabase
        .from(tabela)
        .select('*')
        .in('id', ids)

      if (!error && Array.isArray(data)) return data
      return []
    }

    async function carregarResumoNpc(fichaNpc) {
      setDadosNpcTurno({ carregando: true, equipamentos: [], pericias: [], magias: [] })

      const [invLista, perColuna, magColuna] = await Promise.all([
        buscarVinculadosPorColuna('inventario', fichaNpc.id),
        buscarVinculadosPorColuna('pericias', fichaNpc.id),
        buscarVinculadosPorColuna('magias', fichaNpc.id),
      ])

      const perIds = Array.isArray(fichaNpc.pericias_ids) ? fichaNpc.pericias_ids : []
      const magIds = Array.isArray(fichaNpc.magias_ids) ? fichaNpc.magias_ids : []

      const [perPorId, magPorId] = await Promise.all([
        perColuna.length === 0 ? buscarPorIdsNaFicha('pericias', perIds) : Promise.resolve([]),
        magColuna.length === 0 ? buscarPorIdsNaFicha('magias', magIds) : Promise.resolve([]),
      ])

      if (!ativo) return

      const invFallback = Array.isArray(fichaNpc.inventario)
        ? fichaNpc.inventario
        : Array.isArray(fichaNpc.equipamentos)
        ? fichaNpc.equipamentos
        : []
      const perFallback = Array.isArray(fichaNpc.pericias) ? fichaNpc.pericias : []
      const magFallback = Array.isArray(fichaNpc.magias) ? fichaNpc.magias : []

      const perFinal = perColuna.length > 0 ? perColuna : perPorId.length > 0 ? perPorId : perFallback
      const magFinal = magColuna.length > 0 ? magColuna : magPorId.length > 0 ? magPorId : magFallback

      setDadosNpcTurno({
        carregando: false,
        equipamentos: invLista.length > 0 ? invLista : invFallback,
        pericias: perFinal,
        magias: magFinal,
      })
    }

    if (combateIniciado && fichaTurnoAtual?.tipo === 'NPC') {
      carregarResumoNpc(fichaTurnoAtual)
    } else {
      setDadosNpcTurno({ carregando: false, equipamentos: [], pericias: [], magias: [] })
    }

    return () => {
      ativo = false
    }
  }, [combateIniciado, fichaTurnoAtual?.id, fichaTurnoAtual?.tipo])

  async function atualizarFicha(id, campos) {
    const { error } = await supabase.from('fichas').update(campos).eq('id', id)
    if (error) {
      console.error('Erro ao atualizar ficha:', error)
      alert('Erro ao atualizar ficha: ' + error.message)
      return false
    }
    return true
  }

  async function inserirRolagemSegura(payload, contextoLabel = 'ação') {
    const { error } = await supabase.from('rolagens').insert([payload])
    if (error) {
      console.error(`Erro ao inserir ${contextoLabel} em rolagens:`, error)
      alert(`Erro ao registrar ${contextoLabel} no feed: ${error.message}`)
      return false
    }
    return true
  }

  // Menor iniciativa age primeiro; em empate, menor Percepção age primeiro
  function ordenarIniciativa(lista) {
    return [...lista].sort((a, b) => {
      const fichaA = obterFichaPorId(a.fichaId)
      const fichaB = obterFichaPorId(b.fichaId)
      const perA = fichaA?.percepcao ?? 999
      const perB = fichaB?.percepcao ?? 999

      if (a.iniciativa === null && b.iniciativa === null) {
        return perA - perB
      }
      if (a.iniciativa === null) return 1
      if (b.iniciativa === null) return -1
      if (a.iniciativa !== b.iniciativa) return a.iniciativa - b.iniciativa
      return perA - perB
    })
  }

  function aplicarOrdenacaoMantendoTurno(lista, atualId) {
    const ordenada = ordenarIniciativa(lista)
    if (atualId) {
      const novoIdx = ordenada.findIndex((c) => c.fichaId === atualId)
      if (novoIdx >= 0) setTurnoIndex(novoIdx)
    }
    return ordenada
  }

  async function iniciarCombate() {
    setCombateIniciado(true)
    setRodada(1)
    setTurnoIndex(0)
    setCombate((prev) =>
      ordenarIniciativa(prev.map((c) => ({ ...c, iniciativa: null })))
    )
    await onIniciarCombate?.()
  }

  async function encerrarCombate() {
    setCombateIniciado(false)
    setRodada(1)
    setTurnoIndex(0)
    setCombate((prev) =>
      ordenarIniciativa(prev.map((c) => ({ ...c, iniciativa: null })))
    )
    await onEncerrarCombate?.()
  }

  function adicionarAoCombate(ficha, qtdCustom = null) {
    const ehMinion = ficha.tipo === 'MINION'
    const qtdAdicionar = ehMinion ? Math.max(1, Number(qtdCustom ?? qtdMinion) || 1) : 1
    const atualId = combate[turnoIndex]?.fichaId

    setCombate((prev) => {
      const idx = prev.findIndex((c) => c.fichaId === ficha.id)
      if (idx >= 0) {
        if (!ehMinion) return prev
        const atualizada = [...prev]
        atualizada[idx] = {
          ...atualizada[idx],
          quantidade: (atualizada[idx].quantidade || 1) + qtdAdicionar,
        }
        return aplicarOrdenacaoMantendoTurno(atualizada, atualId)
      }

      return aplicarOrdenacaoMantendoTurno(
        [...prev, { fichaId: ficha.id, iniciativa: null, quantidade: qtdAdicionar }],
        atualId
      )
    })
  }

  function adicionarFiltradosAoCombate() {
    const atualId = combate[turnoIndex]?.fichaId
    setCombate((prev) => {
      const existentes = new Set(prev.map((c) => c.fichaId))
      const novos = fichasFiltradas
        .filter((f) => !existentes.has(f.id))
        .map((f) => ({
          fichaId: f.id,
          iniciativa: null,
          quantidade: f.tipo === 'MINION' ? Math.max(1, Number(qtdMinion) || 1) : 1,
        }))
      if (novos.length === 0) return prev
      return aplicarOrdenacaoMantendoTurno([...prev, ...novos], atualId)
    })
  }

  function alterarQuantidadeGrupo(fichaId, delta) {
    setCombate((prev) =>
      prev.map((c) => {
        if (c.fichaId !== fichaId) return c
        const novaQtd = Math.max(0, (c.quantidade || 1) + delta)
        return { ...c, quantidade: novaQtd }
      })
    )
  }

  // Mestre rola apenas para NPCs, Criaturas e Minions (não para Jogadores)
  async function rolarIniciativaNpcsECriaturas() {
    const atualId = combate[turnoIndex]?.fichaId
    const rolagensParaInserir = []

    const novaLista = combate.map((c) => {
      const ficha = obterFichaPorId(c.fichaId)
      if (!ficha || ficha.tipo === 'JOGADOR') return c

      const dado = Math.floor(Math.random() * 10) + 1
      const qtdLabel = ficha.tipo === 'MINION' ? ` x${c.quantidade || 1}` : ''

      rolagensParaInserir.push({
        ficha_id: ficha.id,
        personagem_nome: `${ficha.nome}${qtdLabel}`,
        tipo_teste: `Iniciativa (${ficha.tipo})`,
        dado_rolado: dado,
        alvo: null,
        resultado: 'SUCESSO',
        detalhes: `Iniciativa rolada pelo Mestre: ${dado} (PER ${ficha.percepcao})`,
      })

      return { ...c, iniciativa: dado }
    })

    const ordenada = aplicarOrdenacaoMantendoTurno(novaLista, atualId)
    setCombate(ordenada)
    setRodada(1)
    if (!atualId) setTurnoIndex(0)

    if (rolagensParaInserir.length > 0) {
      const { error } = await supabase.from('rolagens').insert(rolagensParaInserir)
      if (error) {
        console.error('Erro ao inserir iniciativas em rolagens:', error)
        alert('Erro ao registrar iniciativas no feed: ' + error.message)
      }
    }
  }

  async function rolarIniciativaUm(fichaId) {
    const ficha = obterFichaPorId(fichaId)
    if (!ficha) return

    const item = combate.find((c) => c.fichaId === fichaId)
    const qtdLabel = ficha.tipo === 'MINION' ? ` x${item?.quantidade || 1}` : ''
    const atualId = combate[turnoIndex]?.fichaId
    const dado = Math.floor(Math.random() * 10) + 1

    setCombate((prev) =>
      aplicarOrdenacaoMantendoTurno(
        prev.map((c) => (c.fichaId === fichaId ? { ...c, iniciativa: dado } : c)),
        atualId
      )
    )

    await inserirRolagemSegura(
      {
        ficha_id: ficha.id,
        personagem_nome: `${ficha.nome}${qtdLabel}`,
        tipo_teste: `Iniciativa (${ficha.tipo})`,
        dado_rolado: dado,
        alvo: null,
        resultado: 'SUCESSO',
        detalhes: `Iniciativa: ${dado} (PER ${ficha.percepcao})`,
      },
      'iniciativa'
    )
  }

  async function registrarIniciativaFisicaMestre(fichaId) {
    const ficha = obterFichaPorId(fichaId)
    if (!ficha) return

    const item = combate.find((c) => c.fichaId === fichaId)
    const qtdLabel = ficha.tipo === 'MINION' ? ` x${item?.quantidade || 1}` : ''

    const entrada = window.prompt(
      `Dado físico de iniciativa para "${ficha.nome}${qtdLabel}" (ex: 1 a 10):`
    )
    if (entrada === null || entrada.trim() === '') return

    const valor = Number(entrada)
    if (Number.isNaN(valor)) {
      alert('Digite um número válido para a rolagem física.')
      return
    }

    const atualId = combate[turnoIndex]?.fichaId
    setCombate((prev) =>
      aplicarOrdenacaoMantendoTurno(
        prev.map((c) => (c.fichaId === fichaId ? { ...c, iniciativa: valor } : c)),
        atualId
      )
    )

    await inserirRolagemSegura(
      {
        ficha_id: ficha.id,
        personagem_nome: `${ficha.nome}${qtdLabel}`,
        tipo_teste: `Iniciativa Física (${ficha.tipo})`,
        dado_rolado: valor,
        alvo: null,
        resultado: 'SUCESSO',
        detalhes: `Rolagem física registrada: ${valor} (PER ${ficha.percepcao})`,
      },
      'iniciativa física'
    )
  }

  function alterarIniciativaManual(fichaId, valor) {
    const atualId = combate[turnoIndex]?.fichaId
    const num = valor === '' ? null : Number(valor)
    setCombate((prev) =>
      aplicarOrdenacaoMantendoTurno(
        prev.map((c) => (c.fichaId === fichaId ? { ...c, iniciativa: num } : c)),
        atualId
      )
    )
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
    setCombate((prev) => {
      const idxRemovido = prev.findIndex((c) => c.fichaId === fichaId)
      const restante = prev.filter((c) => c.fichaId !== fichaId)
      if (restante.length === 0) {
        setTurnoIndex(0)
      } else if (idxRemovido < turnoIndex) {
        setTurnoIndex((t) => Math.max(0, t - 1))
      } else if (turnoIndex >= restante.length) {
        setTurnoIndex(0)
      }
      return restante
    })
  }

  function limparCombate() {
    setCombate([])
    setTurnoIndex(0)
    setRodada(1)
    setCombateIniciado(false)
  }

  // Ações rápidas da criatura no turno atual
  async function atualizarDetalhesCriaturaTurno(ficha, proximoDetalhes) {
    await atualizarFicha(ficha.id, { detalhes_criatura: proximoDetalhes })
  }

  async function anunciarAtaqueCriatura(ficha, acao) {
    const danoRolado = rolarExpressaoDano(acao.dano)
    const dadoNumerico = danoRolado ? Number(danoRolado.total) || 0 : 0

    await inserirRolagemSegura(
      {
        ficha_id: ficha.id,
        personagem_nome: ficha.nome,
        tipo_teste: `Ataque: ${acao.nome}`,
        dado_rolado: dadoNumerico,
        alvo: null,
        resultado: 'SUCESSO',
        detalhes:
          [
            danoRolado?.resumo || (acao.dano ? `Dano: ${acao.dano}` : null),
            acao.alcance,
            acao.efeito,
          ]
            .filter(Boolean)
            .join(' • ') || 'Ação de criatura em combate',
      },
      'ataque da criatura'
    )
  }

  async function rolarAtributoRapido(ficha, attrKey, attrLabel) {
    const padrao = ficha.tipo === 'CRIATURA' || ficha.tipo === 'MINION' ? 9 : 8
    const valorAttr = Number(ficha[attrKey]) || padrao
    const rol = avaliarRolagem1d10(valorAttr, 0)

    await inserirRolagemSegura(
      {
        ficha_id: ficha.id,
        personagem_nome: ficha.nome,
        tipo_teste: attrLabel,
        dado_rolado: Number(rol.dado) || 0,
        alvo: rol.alvo,
        resultado: rol.resultado,
        detalhes: rol.detalhes,
      },
      'teste de atributo'
    )
  }

  async function obterPmAtualSeguro(fichaRef) {
    const emMemoria = obterFichaPorId(fichaRef.id) || fichaRef
    let pmValor = Number(emMemoria.pm_atual)

    if (Number.isNaN(pmValor)) {
      const { data: fichaBanco, error } = await supabase
        .from('fichas')
        .select('pm_atual, pm_max')
        .eq('id', emMemoria.id)
        .single()

      if (!error && fichaBanco) {
        pmValor = Number(fichaBanco.pm_atual)
      }
    }

    return Math.max(0, Number.isNaN(pmValor) ? 0 : pmValor)
  }

  async function acionarItemNpc(ficha, categoria, item) {
    const fichaAtual = obterFichaPorId(ficha.id) || ficha
    const nomeItem = item.nome || item.titulo || item.name || categoria
    const attrChaveRaw = String(
      item.atributo_teste || item.atributo || item.attr || item.chave_atributo || ''
    ).toLowerCase()
    const attrKey = MAPA_ATRIBUTOS[attrChaveRaw]
    const custo = extrairCustoPm(item)
    const pmAntes = await obterPmAtualSeguro(fichaAtual)

    // Trava de PM: bloqueia perícia ou magia que exija PM quando a mana é insuficiente ou zerada
    if ((categoria === 'MAGIA' || categoria === 'PERICIA') && custo.valor > 0 && pmAntes < custo.valor) {
      alert(
        `Mana insuficiente para executar "${nomeItem}"! Custo: ${custo.valor} PM • PM atual de ${fichaAtual.nome}: ${pmAntes}/${fichaAtual.pm_max ?? pmAntes}.`
      )
      return
    }

    // 1. MAGIA: apenas gasta o PM descrito (dado_rolado numérico para compatibilidade de coluna)
    if (categoria === 'MAGIA') {
      const pmDepois = custo.valor > 0 ? Math.max(0, pmAntes - custo.valor) : pmAntes
      if (custo.valor > 0) {
        await atualizarFicha(fichaAtual.id, { pm_atual: pmDepois })
      }

      const infoPm =
        custo.valor > 0
          ? `Gasto: -${custo.valor} PM (Restante: ${pmDepois}/${fichaAtual.pm_max ?? pmDepois})`
          : custo.temCusto
          ? `Custo: ${custo.raw} PM`
          : 'Conjuração sem custo de PM'
      const infoExtra = [item.efeito, item.descricao, item.alcance, item.duracao]
        .filter(Boolean)
        .join(' • ')

      await inserirRolagemSegura(
        {
          ficha_id: fichaAtual.id,
          personagem_nome: fichaAtual.nome,
          tipo_teste: `Magia: ${nomeItem}${custo.valor > 0 ? ` (-${custo.valor} PM)` : ''}`,
          dado_rolado: custo.valor > 0 ? Number(custo.valor) || 0 : 0,
          alvo: null,
          resultado: 'SUCESSO',
          detalhes: [infoPm, infoExtra].filter(Boolean).join(' • '),
        },
        'uso de magia'
      )
      return
    }

    // 2. PERÍCIA: executa detalhes, rola atributo definido nela e desconta custo de PM
    if (categoria === 'PERICIA') {
      const chaveResolvida = attrKey || 'habilidade'
      const valorAttr = fichaAtual[chaveResolvida] ?? 9
      const grau = Number(item.graduacao ?? item.grau ?? item.nivel ?? 0) || 0
      const rol = avaliarRolagem1d10(valorAttr, grau)

      const pmDepois = custo.valor > 0 ? Math.max(0, pmAntes - custo.valor) : pmAntes
      if (custo.valor > 0) {
        await atualizarFicha(fichaAtual.id, { pm_atual: pmDepois })
      }

      const detalhesPericia = item.detalhes || item.descricao || item.efeito || ''
      const infoPm =
        custo.valor > 0
          ? `Gasto: -${custo.valor} PM (Restante: ${pmDepois}/${fichaAtual.pm_max ?? pmDepois})`
          : ''

      await inserirRolagemSegura(
        {
          ficha_id: fichaAtual.id,
          personagem_nome: fichaAtual.nome,
          tipo_teste: `Perícia: ${nomeItem} (${chaveResolvida.toUpperCase()})`,
          dado_rolado: Number(rol.dado) || 0,
          alvo: rol.alvo,
          resultado: rol.resultado,
          detalhes: [
            rol.detalhes,
            grau > 0 ? `Grau +${grau}` : null,
            infoPm || null,
            detalhesPericia || null,
          ]
            .filter(Boolean)
            .join(' • '),
        },
        'teste de perícia'
      )
      return
    }

    // 3. ARMA / INVENTÁRIO: lê campos do item sem chamar .filter() em string
    const colunasIgnoradas = new Set([
      'id',
      'ficha_id',
      'personagem_id',
      'user_id',
      'created_at',
      'updated_at',
      'nome',
      'titulo',
      'name',
      'quantidade',
      'qtd',
      'peso',
      'preco',
      'valor',
    ])

    const candidatos = [
      item.dano,
      item.ataque,
      item.valor_dano,
      item.dados_dano,
      item.dado_dano,
      item.dano_base,
      item.rolagem,
      item.efeito,
      item.descricao,
      item.detalhes,
      item.observacoes,
    ]

    if (item && typeof item === 'object') {
      for (const [chave, val] of Object.entries(item)) {
        if (!colunasIgnoradas.has(chave)) {
          candidatos.push(val)
        }
      }
    }

    let danoRolado = null
    for (const candidato of candidatos) {
      const calculado = rolarExpressaoDano(candidato)
      if (calculado) {
        danoRolado = calculado
        break
      }
    }

    const dadoDanoNumerico = danoRolado ? Number(danoRolado.total) || 0 : 0
    const partesDetalhes = [item.efeito, item.descricao, item.alcance].filter(
      (v, idx, arr) => typeof v === 'string' && v.trim() !== '' && arr.indexOf(v) === idx
    )
    const detalhesArma = partesDetalhes.join(' • ')

    await inserirRolagemSegura(
      {
        ficha_id: fichaAtual.id,
        personagem_nome: fichaAtual.nome,
        tipo_teste: `Dano Arma/Item: ${nomeItem}`,
        dado_rolado: dadoDanoNumerico,
        alvo: null,
        resultado: 'SUCESSO',
        detalhes: danoRolado
          ? [danoRolado.resumo, detalhesArma].filter(Boolean).join(' • ')
          : detalhesArma || 'Sem dano numérico cadastrado',
      },
      'dano de arma/item'
    )
  }

  const temNpcsCriaturasOuMinionsNaFila = combate.some((c) => {
    const f = obterFichaPorId(c.fichaId)
    return f && f.tipo !== 'JOGADOR'
  })

  const detalhesTurnoCriatura =
    fichaTurnoAtual?.tipo === 'CRIATURA'
      ? normalizarDetalhesCriatura(fichaTurnoAtual.detalhes_criatura)
      : null

  const pmAtualNpcTurno = Math.max(0, Number(fichaTurnoAtual?.pm_atual) || 0)

  return (
    <div className="space-y-6">
      {/* RASTREADOR DE INICIATIVA */}
      <section className="bg-slate-900 border border-amber-500/30 rounded-2xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Swords className="w-5 h-5 text-amber-400" />
            <h2 className="font-bold text-amber-400">Rastreador de Iniciativa</h2>
            {combate.length > 0 && (
              <span className="text-xs bg-slate-800 px-2.5 py-0.5 rounded-full text-slate-300 font-semibold">
                Rodada {rodada} • {combate.length} na fila
              </span>
            )}
            {combateIniciado && (
              <span className="text-[11px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full font-semibold">
                Combate Ativo
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!combateIniciado ? (
              <button
                type="button"
                onClick={iniciarCombate}
                className="text-xs bg-orange-500 hover:bg-orange-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1"
                title="Iniciar combate e avisar jogadores para rolarem iniciativa"
              >
                <Megaphone className="w-3.5 h-3.5" /> Iniciar Combate
              </button>
            ) : (
              <button
                type="button"
                onClick={encerrarCombate}
                className="text-xs bg-rose-600 hover:bg-rose-500 text-white font-bold px-3 py-1.5 rounded-lg flex items-center gap-1"
                title="Encerrar combate e resetar iniciativas mantendo os personagens na fila"
              >
                <Square className="w-3.5 h-3.5" /> Encerrar Combate
              </button>
            )}

            {fichasFiltradas.length > 0 && (
              <button
                type="button"
                onClick={adicionarFiltradosAoCombate}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-2.5 py-1.5 rounded-lg flex items-center gap-1"
                title="Adicionar fichas do filtro atual ao combate"
              >
                <Users className="w-3.5 h-3.5 text-amber-400" /> Add Filtro
              </button>
            )}

            <button
              type="button"
              onClick={rolarIniciativaNpcsECriaturas}
              disabled={!temNpcsCriaturasOuMinionsNaFila}
              className="text-xs bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1"
              title="Rola 1d10 para NPCs, Criaturas e Grupos de Minions (jogadores rolam os deles)"
            >
              <Dices className="w-3.5 h-3.5" /> Rolar NPCs/Criaturas/Minions
            </button>

            <button
              type="button"
              onClick={proximoTurno}
              disabled={combate.length === 0}
              className="text-xs bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1"
            >
              <SkipForward className="w-3.5 h-3.5" /> Próximo Turno
            </button>

            {combate.length > 0 && (
              <button
                type="button"
                onClick={limparCombate}
                className="text-xs bg-slate-800 hover:bg-rose-900/60 text-slate-300 px-2.5 py-1.5 rounded-lg"
                title="Limpar combate"
              >
                Limpar
              </button>
            )}
          </div>
        </div>

        {/* PAINEL DINÂMICO DO TURNO QUANDO FOR CRIATURA, NPC OU MINION */}
        {mostrarPainelTurnoUnitario && (
          <div className="bg-slate-950/90 border border-amber-400/50 rounded-xl p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2 flex-wrap">
                {fichaTurnoAtual.tipo === 'CRIATURA' ? (
                  <Skull className="w-4 h-4 text-rose-400" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-amber-400" />
                )}
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Ação do Turno • {fichaTurnoAtual.nome}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold">
                  {fichaTurnoAtual.tipo}
                </span>
                <span className="text-[11px] text-rose-300 font-semibold">
                  HP {fichaTurnoAtual.hp_atual}/{fichaTurnoAtual.hp_max}
                </span>
                <span className="text-[11px] text-sky-300 font-semibold">
                  PM {fichaTurnoAtual.pm_atual}/{fichaTurnoAtual.pm_max}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {[-5, -1, 1, 5].map((delta) => (
                  <button
                    key={delta}
                    type="button"
                    onClick={() =>
                      atualizarFicha(fichaTurnoAtual.id, {
                        hp_atual: Math.max(0, Math.min(fichaTurnoAtual.hp_max, fichaTurnoAtual.hp_atual + delta)),
                      })
                    }
                    className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                      delta < 0
                        ? 'bg-rose-950/80 hover:bg-rose-900 text-rose-300'
                        : 'bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300'
                    }`}
                  >
                    {delta > 0 ? `+${delta}` : delta}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => aoAbrirFicha(fichaTurnoAtual)}
                  className="text-[11px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1"
                >
                  Ficha <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* VISÃO DINÂMICA PARA CRIATURA */}
            {fichaTurnoAtual.tipo === 'CRIATURA' && detalhesTurnoCriatura && (
              <div className="space-y-3 text-xs">
                {detalhesTurnoCriatura.descricao && (
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {detalhesTurnoCriatura.descricao}
                  </p>
                )}

                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Ataques e Habilidades
                  </span>
                  {detalhesTurnoCriatura.acoes.length === 0 ? (
                    <p className="text-[11px] text-slate-500">
                      Nenhum ataque cadastrado na ficha dinâmica desta criatura.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {detalhesTurnoCriatura.acoes.map((acao) => (
                        <div
                          key={acao.id}
                          className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 flex items-start justify-between gap-2"
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-amber-300">{acao.nome}</span>
                              {acao.dano && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-950/70 text-rose-300">
                                  {acao.dano}
                                </span>
                              )}
                            </div>
                            {acao.alcance && (
                              <p className="text-[10px] text-slate-400">{acao.alcance}</p>
                            )}
                            {acao.efeito && (
                              <p className="text-[10px] text-slate-300/90 leading-snug">{acao.efeito}</p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => anunciarAtaqueCriatura(fichaTurnoAtual, acao)}
                            className="text-[10px] px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500/35 text-amber-300 font-bold shrink-0"
                            title="Calcular e enviar dano no feed da mesa"
                          >
                            Usar
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {detalhesTurnoCriatura.partes.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-400" /> Partes / Sub-sistemas
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {detalhesTurnoCriatura.partes.map((parte) => (
                        <div
                          key={parte.id}
                          className={`border rounded-lg p-2 space-y-1 ${
                            parte.morta
                              ? 'bg-red-950/30 border-red-800/70 opacity-75'
                              : 'bg-slate-900 border-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className={`font-bold ${parte.morta ? 'line-through text-red-300' : 'text-slate-100'}`}>
                              {parte.nome}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const partesAtualizadas = detalhesTurnoCriatura.partes.map((p) =>
                                  p.id === parte.id ? { ...p, morta: !p.morta } : p
                                )
                                atualizarDetalhesCriaturaTurno(fichaTurnoAtual, {
                                  ...detalhesTurnoCriatura,
                                  partes: partesAtualizadas,
                                })
                              }}
                              className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300"
                              title="Alternar estado da parte"
                            >
                              {parte.morta ? 'Morta' : 'Ativa'}
                            </button>
                          </div>
                          <div className="flex items-center justify-between text-[10px] text-slate-400">
                            <span className={parte.hpMax && parte.hpAtual / parte.hpMax <= 0.25 && parte.hpAtual > 0 ? 'hp-critical text-red-400 font-bold' : ''}>PV: {parte.hpAtual}/{parte.hpMax}</span>
                            <div className="flex gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  const partesAtualizadas = detalhesTurnoCriatura.partes.map((p) => {
                                    if (p.id !== parte.id) return p
                                    const hp = Math.max(0, (p.hpAtual ?? 0) - 5)
                                    return { ...p, hpAtual: hp, morta: hp === 0 ? true : p.morta }
                                  })
                                  atualizarDetalhesCriaturaTurno(fichaTurnoAtual, {
                                    ...detalhesTurnoCriatura,
                                    partes: partesAtualizadas,
                                  })
                                }}
                                className="px-1.5 bg-slate-800 rounded text-rose-300 font-bold"
                              >
                                -5
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const partesAtualizadas = detalhesTurnoCriatura.partes.map((p) =>
                                    p.id === parte.id ? { ...p, hpAtual: (p.hpAtual ?? 0) + 5 } : p
                                  )
                                  atualizarDetalhesCriaturaTurno(fichaTurnoAtual, {
                                    ...detalhesTurnoCriatura,
                                    partes: partesAtualizadas,
                                  })
                                }}
                                className="px-1.5 bg-slate-800 rounded text-emerald-300 font-bold"
                              >
                                +5
                              </button>
                            </div>
                          </div>
                          {Array.isArray(parte.recargaSlots) && parte.recargaSlots.length > 0 && (
                            <div className="flex items-center gap-1 pt-0.5">
                              <span className="text-[10px] text-amber-300">Recarga:</span>
                              {parte.recargaSlots.map((marcado, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => {
                                    const slots = [...parte.recargaSlots]
                                    slots[idx] = !slots[idx]
                                    const partesAtualizadas = detalhesTurnoCriatura.partes.map((p) =>
                                      p.id === parte.id ? { ...p, recargaSlots: slots } : p
                                    )
                                    atualizarDetalhesCriaturaTurno(fichaTurnoAtual, {
                                      ...detalhesTurnoCriatura,
                                      partes: partesAtualizadas,
                                    })
                                  }}
                                  className="text-[11px] px-1 rounded bg-slate-950 border border-slate-700"
                                >
                                  {marcado ? <CheckSquare className="w-3 h-3 text-amber-400 inline" /> : '☐'}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {detalhesTurnoCriatura.tracos.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {detalhesTurnoCriatura.tracos.map((traco) => (
                      <span
                        key={traco.id}
                        title={traco.descricao}
                        className="text-[10px] px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300"
                      >
                        <strong className="text-amber-300">{traco.nome}:</strong> {traco.descricao}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* VISÃO DINÂMICA PARA NPC (E MINION) */}
            {fichaTurnoAtual.tipo !== 'CRIATURA' && (
              <div className="space-y-3 text-xs">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    ['forca', 'Força'],
                    ['destreza', 'Destreza'],
                    ['habilidade', 'Habilidade'],
                    ['resistencia', 'Resistência'],
                    ['mira', 'Mira'],
                    ['magia', 'Magia'],
                    ['percepcao', 'Percepção'],
                  ].map(([key, label]) => {
                    const val = fichaTurnoAtual[key] ?? (fichaTurnoAtual.tipo === 'MINION' ? 9 : 8)
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => rolarAtributoRapido(fichaTurnoAtual, key, label)}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-amber-500/20 border border-slate-800 text-slate-200 hover:text-amber-300 font-semibold"
                      >
                        {label} ({val})
                      </button>
                    )
                  })}
                </div>

                {fichaTurnoAtual.tipo === 'NPC' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    {/* Armas / Inventário: calcula apenas o dano */}
                    <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 space-y-1">
                      <span className="text-[10px] font-bold uppercase text-amber-300 block">
                        Armas & Inventário (Calcular Dano)
                      </span>
                      {dadosNpcTurno.carregando ? (
                        <p className="text-[10px] text-slate-500">Carregando...</p>
                      ) : dadosNpcTurno.equipamentos.length === 0 ? (
                        <p className="text-[10px] text-slate-500">Nenhum item vinculado a este NPC.</p>
                      ) : (
                        dadosNpcTurno.equipamentos.map((eq, i) => {
                          const nomeItem = eq.nome || eq.titulo || eq.name || 'Item'
                          const danoItem =
                            eq.dano ??
                            eq.ataque ??
                            eq.valor_dano ??
                            eq.dados_dano ??
                            eq.rolagem
                          return (
                            <button
                              key={eq.id ?? i}
                              type="button"
                              onClick={() => acionarItemNpc(fichaTurnoAtual, 'ARMA', eq)}
                              className="w-full text-left text-[11px] text-slate-200 hover:text-amber-300 border-b border-slate-800/70 pb-1 last:border-none last:pb-0 flex items-center justify-between gap-1"
                              title="Calcular dano da arma no feed"
                            >
                              <span>
                                <span className="font-semibold">{nomeItem}</span>
                                {danoItem && <span className="text-rose-300 ml-1">({danoItem})</span>}
                              </span>
                              <Swords className="w-3 h-3 text-rose-400 shrink-0" />
                            </button>
                          )
                        })
                      )}
                    </div>

                    {/* Perícias: executa detalhes, testa atributo da perícia e desconta PM */}
                    <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 space-y-1">
                      <span className="text-[10px] font-bold uppercase text-purple-300 block">
                        Perícias (Teste + Detalhes + PM)
                      </span>
                      {dadosNpcTurno.carregando ? (
                        <p className="text-[10px] text-slate-500">Carregando...</p>
                      ) : dadosNpcTurno.pericias.length === 0 ? (
                        <p className="text-[10px] text-slate-500">Nenhuma perícia vinculada a este NPC.</p>
                      ) : (
                        dadosNpcTurno.pericias.map((per, i) => {
                          const nomePer = per.nome || per.titulo || per.name || 'Perícia'
                          const grauPer = per.graduacao ?? per.grau ?? per.nivel
                          const custoExtraido = extrairCustoPm(per)
                          const semPmSuficiente =
                            custoExtraido.valor > 0 && pmAtualNpcTurno < custoExtraido.valor

                          return (
                            <button
                              key={per.id ?? i}
                              type="button"
                              disabled={semPmSuficiente}
                              onClick={() => acionarItemNpc(fichaTurnoAtual, 'PERICIA', per)}
                              className={`w-full text-left text-[11px] border-b border-slate-800/70 pb-1 last:border-none last:pb-0 flex items-center justify-between gap-1 ${
                                semPmSuficiente
                                  ? 'text-slate-500 opacity-50 cursor-not-allowed'
                                  : 'text-slate-200 hover:text-purple-300'
                              }`}
                              title={
                                semPmSuficiente
                                  ? `PM insuficiente (${pmAtualNpcTurno} PM disponíveis, requer ${custoExtraido.valor} PM)`
                                  : 'Executar perícia, testar atributo e descontar PM'
                              }
                            >
                              <span>
                                <span className="font-semibold">{nomePer}</span>
                                {grauPer !== undefined && grauPer !== null && (
                                  <span className="text-slate-400 ml-1">• Grau {grauPer}</span>
                                )}
                                {custoExtraido.valor > 0 && (
                                  <span className={`ml-1 ${semPmSuficiente ? 'text-rose-400' : 'text-sky-300'}`}>
                                    ({custoExtraido.valor} PM{semPmSuficiente ? ' • Sem PM' : ''})
                                  </span>
                                )}
                              </span>
                              <Dices className="w-3 h-3 text-purple-300 shrink-0" />
                            </button>
                          )
                        })
                      )}
                    </div>

                    {/* Magias: apenas gasta o custo de PM */}
                    <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 space-y-1">
                      <span className="text-[10px] font-bold uppercase text-sky-300 block">
                        Magias (Gastar PM)
                      </span>
                      {dadosNpcTurno.carregando ? (
                        <p className="text-[10px] text-slate-500">Carregando...</p>
                      ) : dadosNpcTurno.magias.length === 0 ? (
                        <p className="text-[10px] text-slate-500">Nenhuma magia vinculada a este NPC.</p>
                      ) : (
                        dadosNpcTurno.magias.map((mag, i) => {
                          const nomeMag = mag.nome || mag.titulo || mag.name || 'Magia'
                          const custoExtraido = extrairCustoPm(mag)
                          const semPmSuficiente =
                            custoExtraido.valor > 0 && pmAtualNpcTurno < custoExtraido.valor

                          return (
                            <button
                              key={mag.id ?? i}
                              type="button"
                              disabled={semPmSuficiente}
                              onClick={() => acionarItemNpc(fichaTurnoAtual, 'MAGIA', mag)}
                              className={`w-full text-left text-[11px] border-b border-slate-800/70 pb-1 last:border-none last:pb-0 flex items-center justify-between gap-1 ${
                                semPmSuficiente
                                  ? 'text-slate-500 opacity-50 cursor-not-allowed'
                                  : 'text-slate-200 hover:text-sky-300'
                              }`}
                              title={
                                semPmSuficiente
                                  ? `PM insuficiente (${pmAtualNpcTurno} PM disponíveis, requer ${custoExtraido.valor} PM)`
                                  : 'Descontar custo de PM da magia'
                              }
                            >
                              <span>
                                <span className="font-semibold">{nomeMag}</span>
                                {custoExtraido.valor > 0 && (
                                  <span className={`ml-1 ${semPmSuficiente ? 'text-rose-400' : 'text-sky-300'}`}>
                                    ({custoExtraido.valor} PM{semPmSuficiente ? ' • Sem PM' : ''})
                                  </span>
                                )}
                              </span>
                              <Sparkles className="w-3 h-3 text-sky-300 shrink-0" />
                            </button>
                          )
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {combate.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-3">
            Clique em <strong>"+ Combate"</strong> nos cards abaixo, use <strong>"Iniciar Combate"</strong> para chamar os jogadores e role NPCs, Criaturas ou Grupos de Minions.
          </p>
        ) : (
          <div className="space-y-2">
            {combate.map((c, idx) => {
              const ficha = obterFichaPorId(c.fichaId)
              if (!ficha) return null

              const ehMinion = ficha.tipo === 'MINION'
              const qtdAtual = c.quantidade ?? 1
              const ehTurnoAtual = combateIniciado && idx === turnoIndex
              const empatado =
                c.iniciativa !== null &&
                combate.filter((outro) => outro.iniciativa === c.iniciativa).length > 1
              const emCritico = (ficha.hp_atual ?? 0) <= 0 || (ehMinion && qtdAtual <= 0)
              const ehJogador = ficha.tipo === 'JOGADOR'

              return (
                <div
                  key={c.fichaId}
                  className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs transition ${
                    ehTurnoAtual
                      ? 'bg-amber-500/15 border-amber-400 turno-atual'
                      : emCritico
                      ? 'bg-red-950/30 border-red-800/70'
                      : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold text-slate-500 w-5">{idx + 1}º</span>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-slate-100">{ficha.nome}</span>
                        {ehMinion && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                            {qtdAtual}x no grupo
                          </span>
                        )}
                        {ehTurnoAtual && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500 text-slate-950">
                            TURNO ATUAL
                          </span>
                        )}
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                          {ficha.tipo} • PER {ficha.percepcao} • HP {ficha.hp_atual}/{ficha.hp_max}
                        </span>
                        {ehJogador && combateIniciado && c.iniciativa === null && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">
                            Aguardando Jogador
                          </span>
                        )}
                        {ficha.oculta && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-950/80 text-purple-300 border border-purple-700/60">
                            Oculta
                          </span>
                        )}
                        {!ehMinion && ficha.hp_atual === 0 && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-600/80 text-white">
                            0 HP
                          </span>
                        )}
                        {ehMinion && qtdAtual === 0 && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-600/80 text-white">
                            GRUPO ZERADO
                          </span>
                        )}
                      </div>
                      {empatado && (
                        <span className="text-[10px] text-amber-400 font-semibold block mt-0.5">
                          Empate na iniciativa! Desempate por menor Percepção (ou role 1d10).
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {ehMinion && (
                      <div className="flex items-center gap-1 bg-slate-900 border border-slate-700 rounded-lg px-1.5 py-0.5">
                        <button
                          type="button"
                          onClick={() => alterarQuantidadeGrupo(c.fichaId, -1)}
                          className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 rounded font-bold text-rose-300"
                          title="Diminuir 1 unidade do grupo"
                        >
                          -
                        </button>
                        <span className="font-bold text-amber-300 px-1">{qtdAtual}x</span>
                        <button
                          type="button"
                          onClick={() => alterarQuantidadeGrupo(c.fichaId, 1)}
                          className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 rounded font-bold text-emerald-300"
                          title="Aumentar 1 unidade do grupo"
                        >
                          +
                        </button>
                      </div>
                    )}

                    <input
                      key={`ini-${c.fichaId}-${c.iniciativa ?? 'vazio'}`}
                      type="number"
                      min="1"
                      max="10"
                      placeholder="1d10"
                      defaultValue={c.iniciativa ?? ''}
                      onBlur={(e) => alterarIniciativaManual(c.fichaId, e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
                      className="w-14 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-center font-bold text-amber-300 focus:border-amber-400 focus:outline-none"
                      title="Inserção/ajuste manual de iniciativa"
                    />

                    <button
                      type="button"
                      onClick={() => registrarIniciativaFisicaMestre(c.fichaId)}
                      className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-emerald-400"
                      title="Inserir rolagem de dado físico"
                    >
                      <Hand className="w-3.5 h-3.5" />
                    </button>

                    {!ehJogador && (
                      <button
                        type="button"
                        onClick={() => rolarIniciativaUm(c.fichaId)}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-amber-400"
                        title="Rolar 1d10"
                      >
                        <Dices className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      type="button"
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
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-sm font-bold text-slate-300">Painel Geral da Mesa (Tempo Real)</h2>
            <div className="flex items-center gap-1.5 text-xs bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg">
              <span className="text-slate-400">Qtd Minion padrão:</span>
              <input
                type="number"
                min="1"
                max="50"
                value={qtdMinion}
                onChange={(e) => setQtdMinion(Math.max(1, Number(e.target.value) || 1))}
                className="w-12 bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-center font-bold text-amber-300 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex gap-1.5 text-xs flex-wrap">
            {['TODOS', 'JOGADOR', 'NPC', 'CRIATURA', 'MINION'].map((tipo) => (
              <button
                key={tipo}
                type="button"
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
          {fichasFiltradas.map((ficha) => {
            const itemCombate = combate.find((c) => c.fichaId === ficha.id)
            const jaNoCombate = Boolean(itemCombate)
            const ehMinion = ficha.tipo === 'MINION'

            return (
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
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-base">{ficha.nome}</h3>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-amber-400">
                        {ficha.tipo}
                      </span>
                      {ehMinion && jaNoCombate && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                          {itemCombate.quantidade || 1}x na fila
                        </span>
                      )}
                      {ficha.oculta && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                          Oculta
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">
                      {ficha.raca} • {ficha.classe} • Nv {ficha.nivel} • RD {ficha.armadura_total} • PER {ficha.percepcao}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => atualizarFicha(ficha.id, { oculta: !ficha.oculta })}
                      className={`p-1.5 rounded-lg border text-xs ${
                        !ficha.oculta
                          ? 'bg-slate-800 border-slate-700 text-slate-300'
                          : 'bg-purple-950/60 border-purple-700 text-purple-300'
                      }`}
                      title={!ficha.oculta ? 'Visível para jogadores' : 'Oculto dos jogadores'}
                    >
                      {!ficha.oculta ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      disabled={jaNoCombate && !ehMinion}
                      onClick={() => adicionarAoCombate(ficha)}
                      className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 ${
                        jaNoCombate && !ehMinion
                          ? 'bg-slate-800/60 text-slate-500 cursor-default'
                          : 'bg-slate-800 hover:bg-amber-500/20 hover:text-amber-400 text-slate-200'
                      }`}
                      title={
                        ehMinion
                          ? `Adicionar +${qtdMinion} unidades deste Minion ao combate`
                          : 'Adicionar ao combate'
                      }
                    >
                      <Plus className="w-3 h-3" />{' '}
                      {ehMinion
                        ? `+${qtdMinion}x Combate`
                        : jaNoCombate
                        ? 'Na fila'
                        : 'Combate'}
                    </button>
                    <button
                      type="button"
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
                    {ehMinion && <span className="text-slate-500 font-normal ml-1">(por unidade)</span>}
                  </span>
                  <div className="flex gap-1">
                    {[-5, -1, 1, 5].map((delta) => (
                      <button
                        key={delta}
                        type="button"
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
                        type="button"
                        onClick={() => atualizarFicha(ficha.id, { pm_atual: Math.max(0, ficha.pm_atual - 1) })}
                        className="px-1.5 bg-slate-800 rounded font-bold"
                      >-</button>
                      <button
                        type="button"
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
                        type="button"
                        onClick={() => atualizarFicha(ficha.id, { desgaste: Math.max(0, ficha.desgaste - 1) })}
                        className="px-1.5 bg-slate-800 rounded font-bold"
                      >-</button>
                      <button
                        type="button"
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
            )
          })}
        </div>
      </section>
    </div>
  )
}