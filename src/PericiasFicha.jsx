import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import { Award, Plus, Trash2, Sparkles, Dices, Zap, BookOpen, Search, X, ShieldAlert } from 'lucide-react'

const ATRIBUTOS_OPCOES = [
  { key: '', label: 'Nenhum (Passiva / Sem teste)' },
  { key: 'forca', label: 'Força' },
  { key: 'destreza', label: 'Destreza' },
  { key: 'habilidade', label: 'Habilidade' },
  { key: 'vitalidade', label: 'Vitalidade' },
  { key: 'resistencia', label: 'Resistência' },
  { key: 'inteligencia', label: 'Inteligência' },
  { key: 'percepcao', label: 'Percepção' },
  { key: 'mira', label: 'Mira' },
  { key: 'mana', label: 'Mana' },
  { key: 'magia', label: 'Magia' },
  { key: 'fe', label: 'Fé' },
  { key: 'carisma', label: 'Carisma' },
]

export function extrairCustoPmFicha(item) {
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

export function validarPmParaAcao(ficha, item, nomeAcao = 'ação') {
  const custo = extrairCustoPmFicha(item)
  const pmAtual = Math.max(0, Number(ficha?.pm_atual) || 0)
  const pmMax = ficha?.pm_max ?? pmAtual

  if (custo.valor > 0 && pmAtual < custo.valor) {
    alert(
      `Mana insuficiente para executar "${nomeAcao}"! Custo: ${custo.valor} PM • PM atual de ${ficha?.nome || 'personagem'}: ${pmAtual}/${pmMax}.`
    )
    return { permitido: false, custo: custo.valor, pmAtual }
  }

  return { permitido: true, custo: custo.valor, pmAtual }
}

export default function PericiasFicha({ ficha }) {
  if (!ficha) return null

  const [compendio, setCompendio] = useState([])
  const [abertoCompendio, setAbertoCompendio] = useState(false)
  const [busca, setBusca] = useState('')
  const [filtroAttr, setFiltroAttr] = useState('TODOS')

  const [mostrarForm, setMostrarForm] = useState(false)
  const [nome, setNome] = useState('')
  const [custoSp, setCustoSp] = useState(1)
  const [custoPm, setCustoPm] = useState(0)
  const [atributo, setAtributo] = useState('')
  const [descricao, setDescricao] = useState('')

  const pericias = Array.isArray(ficha.pericias) ? ficha.pericias : []
  const spDisponivel = ficha.sp_disponivel ?? 0
  const pmAtual = Math.max(0, Number(ficha.pm_atual) || 0)

  useEffect(() => {
    if (abertoCompendio && compendio.length === 0) {
      buscarCompendio()
    }
  }, [abertoCompendio])

  async function buscarCompendio() {
    const { data } = await supabase
      .from('pericias')
      .select('*')
      .order('nome', { ascending: true })
    if (data) setCompendio(data)
  }

  async function atualizarFicha(campos) {
    await supabase.from('fichas').update(campos).eq('id', ficha.id)
  }

  async function comprarDoCompendio(item) {
    const sp = item.custo_sp || 0
    if (sp > spDisponivel) {
      const confirmar = window.confirm(
        `"${item.nome}" custa ${sp} SP e você tem ${spDisponivel} SP. Deseja adicionar mesmo assim (sem descontar SP)?`
      )
      if (!confirmar) return
    }

    const custoPmItem = extrairCustoPmFicha(item).valor

    const novaPericia = {
      id: Math.random().toString(36).slice(2),
      compendioId: item.id,
      nome: item.nome,
      custoSp: sp,
      custoPm: custoPmItem,
      atributo: item.atributo || '',
      descricao: item.descricao,
    }

    const novoSp = sp <= spDisponivel ? spDisponivel - sp : spDisponivel

    await atualizarFicha({
      pericias: [...pericias, novaPericia],
      sp_disponivel: novoSp,
    })
  }

  async function adicionarPericiaPersonalizada(e) {
    e.preventDefault()
    if (!nome.trim()) return

    const sp = Math.max(0, Number(custoSp) || 0)
    if (sp > spDisponivel) {
      const confirmar = window.confirm(
        `Esta perícia custa ${sp} SP e você tem ${spDisponivel} SP. Deseja adicionar mesmo assim (sem descontar SP)?`
      )
      if (!confirmar) return
    }

    const novaPericia = {
      id: Math.random().toString(36).slice(2),
      nome: nome.trim(),
      custoSp: sp,
      custoPm: Math.max(0, Number(custoPm) || 0),
      atributo,
      descricao: descricao.trim(),
    }

    const novoSp = sp <= spDisponivel ? spDisponivel - sp : spDisponivel

    await atualizarFicha({
      pericias: [...pericias, novaPericia],
      sp_disponivel: novoSp,
    })

    setNome('')
    setCustoSp(1)
    setCustoPm(0)
    setAtributo('')
    setDescricao('')
    setMostrarForm(false)
  }

  async function removerPericia(pericia) {
    const devolverSp =
      pericia.custoSp > 0 &&
      window.confirm(`Deseja devolver os ${pericia.custoSp} SP gastos em "${pericia.nome}"?`)

    const novaLista = pericias.filter((p) => p.id !== pericia.id)
    await atualizarFicha({
      pericias: novaLista,
      ...(devolverSp ? { sp_disponivel: spDisponivel + pericia.custoSp } : {}),
    })
  }

  async function usarPericia(pericia) {
    const validacao = validarPmParaAcao(ficha, pericia, pericia.nome)
    if (!validacao.permitido) return

    const custoPmUsado = validacao.custo
    const pmAntes = validacao.pmAtual

    if (custoPmUsado > 0) {
      await atualizarFicha({ pm_atual: Math.max(0, pmAntes - custoPmUsado) })
    }

    if (pericia.atributo && ficha[pericia.atributo] !== undefined) {
      const valorAttr = ficha[pericia.atributo]
      const penalidadeDesgaste = ficha.desgaste >= 4 ? -2 : 0
      const metadeExata = valorAttr / 2 + penalidadeDesgaste
      const dado = Math.floor(Math.random() * 10) + 1

      let resultado = 'FALHA'
      let detalhes = `${pericia.descricao || 'Uso de perícia'} • Alvo: ≤ ${metadeExata}${
        custoPmUsado > 0 ? ` • ${custoPmUsado} PM gastos` : ''
      }`

      if (dado === 1) {
        resultado = 'CRITICO'
      } else if (dado === 10) {
        resultado = 'ERRO_CRITICO'
      } else if (dado <= Math.floor(metadeExata)) {
        resultado = 'SUCESSO'
      } else if (metadeExata % 1 !== 0 && dado === Math.ceil(metadeExata)) {
        const desempate = Math.floor(Math.random() * 10) + 1
        resultado = desempate <= 5 ? 'SUCESSO' : 'FALHA'
        detalhes += ` | Desempate (${metadeExata}): rolou ${desempate}`
      }

      const labelAttr = ATRIBUTOS_OPCOES.find((a) => a.key === pericia.atributo)?.label || pericia.atributo

      await supabase.from('rolagens').insert([{
        ficha_id: ficha.id,
        personagem_nome: ficha.nome,
        tipo_teste: `Perícia: ${pericia.nome} (${labelAttr})`,
        dado_rolado: dado,
        alvo: Math.floor(metadeExata),
        resultado,
        detalhes,
      }])
    } else {
      await supabase.from('rolagens').insert([{
        ficha_id: ficha.id,
        personagem_nome: ficha.nome,
        tipo_teste: `Perícia: ${pericia.nome}`,
        dado_rolado: custoPmUsado,
        alvo: null,
        resultado: 'SUCESSO',
        detalhes: `${custoPmUsado > 0 ? `${custoPmUsado} PM gastos • ` : ''}${pericia.descricao || 'Habilidade ativada'}`,
      }])
    }
  }

  async function usarPericiaManual(pericia) {
    const validacao = validarPmParaAcao(ficha, pericia, pericia.nome)
    if (!validacao.permitido) return

    const custoPmUsado = validacao.custo
    const pmAntes = validacao.pmAtual

    let dadoFisico = null
    if (pericia.atributo) {
      const entrada = window.prompt(
        `Perícia "${pericia.nome}" (Manual).\nQual valor você tirou no 1d10 físico? (Deixe vazio para só descontar PM e registrar)`
      )
      if (entrada === null) return
      if (entrada.trim() !== '') dadoFisico = Number(entrada)
    }

    if (custoPmUsado > 0) {
      await atualizarFicha({ pm_atual: Math.max(0, pmAntes - custoPmUsado) })
    }

    let resultado = 'SUCESSO'
    let alvo = null
    let detalhes = `Uso manual${custoPmUsado > 0 ? ` • ${custoPmUsado} PM gastos` : ''}`

    if (pericia.atributo && dadoFisico !== null && !Number.isNaN(dadoFisico)) {
      const metade = ficha[pericia.atributo] / 2 + (ficha.desgaste >= 4 ? -2 : 0)
      alvo = Math.floor(metade)
      if (dadoFisico === 1) resultado = 'CRITICO'
      else if (dadoFisico === 10) resultado = 'ERRO_CRITICO'
      else resultado = dadoFisico <= alvo ? 'SUCESSO' : 'FALHA'
      detalhes += ` • Dado físico: ${dadoFisico} (Alvo ≤ ${metade})`
    }

    await supabase.from('rolagens').insert([{
      ficha_id: ficha.id,
      personagem_nome: ficha.nome,
      tipo_teste: `Perícia (Manual): ${pericia.nome}`,
      dado_rolado: dadoFisico ?? custoPmUsado,
      alvo,
      resultado,
      detalhes,
    }])
  }

  const compendioFiltrado = compendio.filter((item) => {
    const bateBusca =
      item.nome.toLowerCase().includes(busca.toLowerCase()) ||
      item.descricao.toLowerCase().includes(busca.toLowerCase())
    const bateAttr =
      filtroAttr === 'TODOS'
        ? true
        : filtroAttr === 'NENHUM'
        ? !item.atributo
        : item.atributo === filtroAttr
    return bateBusca && bateAttr
  })

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
      {/* Cabeçalho e Controle de SP */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-purple-400" />
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
            Perícias ({pericias.length})
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-lg text-xs">
            <span className="text-slate-400">SP:</span>
            <button
              type="button"
              onClick={() => atualizarFicha({ sp_disponivel: Math.max(0, spDisponivel - 1) })}
              className="px-1.5 bg-slate-800 hover:bg-slate-700 rounded font-bold"
            >-</button>
            <strong className="text-purple-300 px-1">{spDisponivel}</strong>
            <button
              type="button"
              onClick={() => atualizarFicha({ sp_disponivel: spDisponivel + 1 })}
              className="px-1.5 bg-slate-800 hover:bg-slate-700 rounded font-bold"
            >+</button>
          </div>

          <button
            type="button"
            onClick={() => setAbertoCompendio(true)}
            className="text-xs bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1"
          >
            <BookOpen className="w-3.5 h-3.5" /> Livro de Perícias
          </button>

          <button
            type="button"
            onClick={() => setMostrarForm(!mostrarForm)}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-2.5 py-1.5 rounded-lg flex items-center gap-1"
            title="Criar perícia personalizada"
          >
            <Plus className="w-3.5 h-3.5" /> Custom
          </button>
        </div>
      </div>

      {/* Formulário Personalizado */}
      {mostrarForm && (
        <form onSubmit={adicionarPericiaPersonalizada} className="bg-slate-950 border border-slate-800 p-3 rounded-xl space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              required
              placeholder="Nome da Perícia personalizada"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="sm:col-span-2 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs focus:border-purple-400 focus:outline-none"
            />
            <select
              value={atributo}
              onChange={(e) => setAtributo(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs"
            >
              {ATRIBUTOS_OPCOES.map((a) => (
                <option key={a.key} value={a.key}>{a.label}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div>
              <label className="text-[10px] text-slate-400 block mb-0.5">Custo em SP</label>
              <input
                type="number"
                min="0"
                value={custoSp}
                onChange={(e) => setCustoSp(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-0.5">Custo em PM</label>
              <input
                type="number"
                min="0"
                value={custoPm}
                onChange={(e) => setCustoPm(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs"
              />
            </div>
            <div className="col-span-2">
              <label className="text-[10px] text-slate-400 block mb-0.5">Descrição / Efeito</label>
              <input
                type="text"
                placeholder="Resumo do efeito..."
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setMostrarForm(false)} className="text-xs bg-slate-800 px-3 py-1.5 rounded-lg">
              Cancelar
            </button>
            <button type="submit" className="text-xs bg-purple-500 text-slate-950 font-bold px-4 py-1.5 rounded-lg">
              Adicionar
            </button>
          </div>
        </form>
      )}

      {/* Lista de Perícias da Ficha */}
      {pericias.length === 0 ? (
        <p className="text-xs text-slate-500 text-center py-2">
          Nenhuma perícia adquirida ainda. Clique em "Livro de Perícias" para gastar seus SP.
        </p>
      ) : (
        <div className="space-y-2.5">
          {pericias.map((p) => {
            const labelAttr = ATRIBUTOS_OPCOES.find((a) => a.key === p.atributo)?.label
            const custoObj = extrairCustoPmFicha(p)
            const semPmSuficiente = custoObj.valor > 0 && pmAtual < custoObj.valor

            return (
              <div
                key={p.id}
                className={`border rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  semPmSuficiente
                    ? 'bg-slate-950/60 border-rose-900/40'
                    : 'bg-slate-950 border-slate-800'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-slate-100">{p.nome}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/15 text-purple-300 font-semibold">
                      {p.custoSp} SP
                    </span>
                    {custoObj.valor > 0 && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded font-semibold flex items-center gap-1 ${
                          semPmSuficiente
                            ? 'bg-rose-950/80 text-rose-300 border border-rose-800/60'
                            : 'bg-sky-500/15 text-sky-300'
                        }`}
                      >
                        {semPmSuficiente && <ShieldAlert className="w-3 h-3" />}
                        {custoObj.valor} PM{semPmSuficiente ? ' • Sem PM' : ''}
                      </span>
                    )}
                    {p.atributo && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-amber-300">
                        {labelAttr}
                      </span>
                    )}
                  </div>
                  {p.descricao && <p className="text-xs text-slate-400">{p.descricao}</p>}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={semPmSuficiente}
                    onClick={() => usarPericia(p)}
                    title={
                      semPmSuficiente
                        ? `Mana insuficiente (${pmAtual}/${ficha.pm_max ?? pmAtual} PM disponíveis; requer ${custoObj.valor} PM)`
                        : 'Usar perícia'
                    }
                    className={`text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition ${
                      semPmSuficiente
                        ? 'bg-slate-800/60 text-slate-500 opacity-50 cursor-not-allowed'
                        : 'bg-purple-500 hover:bg-purple-400 text-slate-950'
                    }`}
                  >
                    {p.atributo ? <Dices className="w-3.5 h-3.5" /> : custoObj.valor > 0 ? <Sparkles className="w-3.5 h-3.5" /> : <Zap className="w-3.5 h-3.5" />}
                    Usar
                  </button>

                  <button
                    type="button"
                    onClick={() => removerPericia(p)}
                    className="p-1.5 bg-slate-800 hover:bg-rose-900/60 text-slate-400 hover:text-rose-300 rounded-lg"
                    title="Remover perícia"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* MODAL DO LIVRO DE PERÍCIAS */}
      {abertoCompendio && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 z-50">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div>
                <h3 className="font-bold text-purple-400 flex items-center gap-2">
                  <BookOpen className="w-4 h-4" /> Livro de Perícias — Conto dos Seis
                </h3>
                <p className="text-[11px] text-slate-400">
                  Seus SP disponíveis: <strong className="text-purple-300">{spDisponivel} SP</strong>
                </p>
              </div>
              <button type="button" onClick={() => setAbertoCompendio(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filtros */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Buscar perícia ou efeito..."
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-2 py-1.5 text-xs focus:border-purple-400 focus:outline-none"
                />
              </div>
              <select
                value={filtroAttr}
                onChange={(e) => setFiltroAttr(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs"
              >
                <option value="TODOS">Todos os Atributos</option>
                <option value="NENHUM">Passivas / Sem Atributo</option>
                {ATRIBUTOS_OPCOES.filter((a) => a.key).map((a) => (
                  <option key={a.key} value={a.key}>{a.label}</option>
                ))}
              </select>
            </div>

            {/* Lista Rolável */}
            <div className="overflow-y-auto space-y-2 pr-1 flex-1">
              {compendioFiltrado.map((item) => {
                const labelAttr = ATRIBUTOS_OPCOES.find((a) => a.key === item.atributo)?.label
                return (
                  <div key={item.id} className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-xs text-slate-100">{item.nome}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-300 font-bold">
                          {item.custo_sp} SP
                        </span>
                        {item.custo_pm > 0 && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300">
                            {item.custo_pm} PM
                          </span>
                        )}
                        {item.atributo && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-amber-300">
                            {labelAttr}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400">{item.descricao}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => comprarDoCompendio(item)}
                      className="text-xs px-2.5 py-1.5 rounded-lg font-bold shrink-0 bg-purple-500 hover:bg-purple-400 text-slate-950"
                    >
                      Comprar
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}