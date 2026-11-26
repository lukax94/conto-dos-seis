import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import { BookOpen, Sparkles, Plus, Trash2, Search, Zap, X, ShieldAlert } from 'lucide-react'

const CUSTO_POR_CIRCULO = { 0: 0, 1: 3, 2: 5, 3: 8, 4: 11, 5: 15 }

function obterCustoMagia(magia, circuloUsado = null) {
  if (circuloUsado !== null && circuloUsado !== undefined && circuloUsado in CUSTO_POR_CIRCULO) {
    return Math.max(0, Number(CUSTO_POR_CIRCULO[circuloUsado]) || 0)
  }
  const direto = magia?.custo_pm ?? magia?.custoPm ?? magia?.custo ?? magia?.pm ?? 0
  return Math.max(0, Number(direto) || 0)
}

export default function GrimorioMagias({ ficha }) {
  const [compendio, setCompendio] = useState([])
  const [abertoCompendio, setAbertoCompendio] = useState(false)
  const [busca, setBusca] = useState('')
  const [filtroTipo, setFiltroTipo] = useState('TODOS')
  const [filtroCirculo, setFiltroCirculo] = useState('TODOS')

  if (!ficha) return null

  const magiasDaFicha = Array.isArray(ficha.magias) ? ficha.magias : []
  const pmAtual = Math.max(0, Number(ficha.pm_atual) || 0)
  const pmMax = ficha.pm_max ?? pmAtual

  useEffect(() => {
    if (abertoCompendio && compendio.length === 0) {
      buscarCompendio()
    }
  }, [abertoCompendio, compendio.length])

  async function buscarCompendio() {
    const { data } = await supabase
      .from('magias')
      .select('*')
      .order('circulo', { ascending: true })
      .order('nome', { ascending: true })
    if (data) setCompendio(data)
  }

  async function atualizarFicha(campos) {
    const { error } = await supabase.from('fichas').update(campos).eq('id', ficha.id)
    if (error) {
      console.error('Erro ao atualizar ficha:', error)
      alert('Erro ao atualizar ficha: ' + error.message)
      return false
    }
    return true
  }

  async function adicionarMagia(magia) {
    if (magiasDaFicha.some((m) => m.id === magia.id)) return
    const novas = [...magiasDaFicha, magia]
    await atualizarFicha({ magias: novas })
  }

  async function removerMagia(magiaId) {
    const novas = magiasDaFicha.filter((m) => m.id !== magiaId)
    await atualizarFicha({ magias: novas })
  }

  async function conjurarMagia(magia, circuloUsado) {
    const custo = obterCustoMagia(magia, circuloUsado)

    if (custo > 0 && pmAtual < custo) {
      alert(
        `Mana insuficiente para conjurar "${magia.nome}"! Custo: ${custo} PM • PM atual de ${ficha.nome}: ${pmAtual}/${pmMax}.`
      )
      return
    }

    const atributoBase = magia.tipo === 'Divina' ? ficha.fe : ficha.magia
    const penalidadeSalva = atributoBase >= 16 ? -4 : atributoBase >= 12 ? -2 : 0
    const aprimorou = circuloUsado > magia.circulo

    const textoSalva =
      magia.salva && magia.salva !== '—'
        ? `Salva: ${magia.salva}${penalidadeSalva < 0 ? ` (${penalidadeSalva} no atributo do alvo)` : ''}`
        : 'Sem salva'

    const pmDepois = custo > 0 ? Math.max(0, pmAtual - custo) : pmAtual
    const detalhes = `${magia.efeito} | ${textoSalva}${
      aprimorou ? ` | Aprimorada para ${circuloUsado}º círculo (+${circuloUsado - magia.circulo} aprimoramento)` : ''
    }`

    if (custo > 0) {
      const ok = await atualizarFicha({ pm_atual: pmDepois })
      if (!ok) return
    }

    await supabase.from('rolagens').insert([{
      ficha_id: ficha.id,
      personagem_nome: ficha.nome,
      tipo_teste: `Magia: ${magia.nome} (${circuloUsado === 0 ? 'Truque' : `${circuloUsado}º Círculo`})`,
      dado_rolado: custo,
      alvo: circuloUsado,
      resultado: 'SUCESSO',
      detalhes: `${custo > 0 ? `${custo} PM gastos (Restante: ${pmDepois}/${pmMax}) • ` : ''}${detalhes}`,
    }])
  }

  async function conjurarManual(magia) {
    const custoPadrao = obterCustoMagia(magia, magia.circulo)
    const custoTexto = window.prompt(
      `Conjurar "${magia.nome}" (Manual).\nQuantos PM deseja gastar? (Padrão: ${custoPadrao} • Atual: ${pmAtual}/${pmMax} PM)`,
      String(custoPadrao)
    )
    if (custoTexto === null) return

    const custo = Math.max(0, Number(custoTexto) || 0)

    if (custo > 0 && pmAtual < custo) {
      alert(
        `Mana insuficiente para conjurar "${magia.nome}"! Custo: ${custo} PM • PM atual de ${ficha.nome}: ${pmAtual}/${pmMax}.`
      )
      return
    }

    const resultadoManual = window.prompt(
      'Opcional: digite o valor de dano/cura rolado nos dados físicos (ou deixe vazio):',
      ''
    )
    if (resultadoManual === null) return

    const pmDepois = custo > 0 ? Math.max(0, pmAtual - custo) : pmAtual

    if (custo > 0) {
      const ok = await atualizarFicha({ pm_atual: pmDepois })
      if (!ok) return
    }

    await supabase.from('rolagens').insert([{
      ficha_id: ficha.id,
      personagem_nome: ficha.nome,
      tipo_teste: `Magia (Manual): ${magia.nome}`,
      dado_rolado: resultadoManual ? Number(resultadoManual) || custo : custo,
      alvo: magia.circulo,
      resultado: 'SUCESSO',
      detalhes: `${custo > 0 ? `${custo} PM gastos (Restante: ${pmDepois}/${pmMax}) • ` : ''}${
        resultadoManual ? `Rolagem física: ${resultadoManual} • ` : ''
      }${magia.efeito}`,
    }])
  }

  const compendioFiltrado = compendio.filter((m) => {
    const bateBusca = m.nome.toLowerCase().includes(busca.toLowerCase())
    const bateTipo =
      filtroTipo === 'TODOS'
        ? true
        : filtroTipo === 'BARDO'
        ? m.bardo === true
        : m.tipo === filtroTipo
    const bateCirculo =
      filtroCirculo === 'TODOS' ? true : m.circulo === Number(filtroCirculo)
    return bateBusca && bateTipo && bateCirculo
  })

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-sky-400" />
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
            Grimório ({magiasDaFicha.length})
          </h3>
          <span className="text-[11px] text-sky-300 font-semibold bg-slate-950 border border-slate-800 px-2 py-0.5 rounded-lg">
            PM: {pmAtual}/{pmMax}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setAbertoCompendio(true)}
          className="text-xs bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40 font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> Adicionar do Livro de Magias
        </button>
      </div>

      {/* Lista de Magias da Ficha */}
      {magiasDaFicha.length === 0 ? (
        <p className="text-xs text-slate-500 text-center py-2">
          Nenhuma magia aprendida ainda. Clique em "Adicionar do Livro de Magias".
        </p>
      ) : (
        <div className="space-y-2.5">
          {magiasDaFicha.map((m) => {
            const custoBase = obterCustoMagia(m, m.circulo)
            const semPmBase = custoBase > 0 && pmAtual < custoBase

            const proximoCirculo = m.circulo + 1
            const podeAprimorar = m.circulo >= 1 && m.circulo < 5
            const custoAprimorado = podeAprimorar ? obterCustoMagia(m, proximoCirculo) : 0
            const semPmAprimorar = podeAprimorar && custoAprimorado > 0 && pmAtual < custoAprimorado

            return (
              <div
                key={m.id}
                className={`border rounded-xl p-3 space-y-2 ${
                  semPmBase
                    ? 'bg-slate-950/60 border-rose-900/40'
                    : 'bg-slate-950 border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-slate-100">{m.nome}</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded font-semibold flex items-center gap-1 ${
                          semPmBase
                            ? 'bg-rose-950/80 text-rose-300 border border-rose-800/60'
                            : 'bg-slate-800 text-sky-300'
                        }`}
                      >
                        {semPmBase && <ShieldAlert className="w-3 h-3" />}
                        {m.circulo === 0 ? 'Truque' : `${m.circulo}º Círculo`} • {custoBase} PM
                        {semPmBase ? ' • Sem PM' : ''}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                        {m.tipo}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      <strong>Alcance:</strong> {m.alcance} • <strong>Duração:</strong> {m.duracao} • <strong>Salva:</strong> {m.salva}
                    </p>
                    <p className="text-xs text-slate-300 mt-1">{m.efeito}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removerMagia(m.id)}
                    className="text-slate-500 hover:text-rose-400 p-1 shrink-0"
                    title="Remover magia da ficha"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Botões de Conjurar e Aprimorar */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    disabled={semPmBase}
                    onClick={() => conjurarMagia(m, m.circulo)}
                    title={
                      semPmBase
                        ? `Mana insuficiente (${pmAtual}/${pmMax} PM disponíveis; requer ${custoBase} PM)`
                        : `Conjurar (${custoBase} PM)`
                    }
                    className={`text-xs font-bold px-3 py-1 rounded-lg flex items-center gap-1 transition ${
                      semPmBase
                        ? 'bg-slate-800/60 text-slate-500 opacity-50 cursor-not-allowed'
                        : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Conjurar ({custoBase} PM)
                  </button>

                  <button
                    type="button"
                    onClick={() => conjurarManual(m)}
                    className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded-lg"
                    title="Gastar PM customizado e registrar rolagem física"
                  >
                    Manual
                  </button>

                  {podeAprimorar && (
                    <button
                      type="button"
                      disabled={semPmAprimorar}
                      onClick={() => conjurarMagia(m, proximoCirculo)}
                      title={
                        semPmAprimorar
                          ? `Mana insuficiente para aprimorar (${pmAtual}/${pmMax} PM disponíveis; requer ${custoAprimorado} PM)`
                          : 'Paga o custo do círculo acima para +1 dado, +1 alvo ou +2 turnos'
                      }
                      className={`text-xs border px-2.5 py-1 rounded-lg flex items-center gap-1 transition ${
                        semPmAprimorar
                          ? 'bg-slate-900/60 text-slate-500 border-slate-800 opacity-50 cursor-not-allowed'
                          : 'bg-slate-800 hover:bg-amber-500/20 text-amber-300 border-slate-700'
                      }`}
                    >
                      <Zap className="w-3 h-3" /> Aprimorar ({proximoCirculo}º • {custoAprimorado} PM)
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* MODAL DO COMPÊNDIO DE MAGIAS */}
      {abertoCompendio && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 z-50">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-bold text-sky-400 flex items-center gap-2">
                <BookOpen className="w-4 h-4" /> Livro de Magias — Conto dos Seis
              </h3>
              <button type="button" onClick={() => setAbertoCompendio(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filtros */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Buscar magia..."
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-2 py-1.5 text-xs focus:border-sky-400 focus:outline-none"
                />
              </div>
              <select
                value={filtroTipo}
                onChange={(e) => setFiltroTipo(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs"
              >
                <option value="TODOS">Todos os Tipos</option>
                <option value="Arcana">Arcana</option>
                <option value="Divina">Divina</option>
                <option value="Natureza">Natureza</option>
                <option value="BARDO">Lista do Bardo 🎵</option>
              </select>
              <select
                value={filtroCirculo}
                onChange={(e) => setFiltroCirculo(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs"
              >
                <option value="TODOS">Todos os Círculos</option>
                <option value="0">Truques (0 PM)</option>
                <option value="1">1º Círculo (3 PM)</option>
                <option value="2">2º Círculo (5 PM)</option>
                <option value="3">3º Círculo (8 PM)</option>
                <option value="4">4º Círculo (11 PM)</option>
                <option value="5">5º Círculo (15 PM)</option>
              </select>
            </div>

            {/* Lista Rolável */}
            <div className="overflow-y-auto space-y-2 pr-1 flex-1">
              {compendioFiltrado.map((m) => {
                const jaTem = magiasDaFicha.some((x) => x.id === m.id)
                const custoCompendio = obterCustoMagia(m, m.circulo)
                return (
                  <div key={m.id} className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-xs text-slate-100">{m.nome}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-sky-300">
                          {m.circulo === 0 ? 'Truque' : `${m.circulo}º`} • {custoCompendio} PM
                        </span>
                        <span className="text-[10px] text-slate-400">{m.tipo}{m.bardo ? ' 🎵' : ''}</span>
                      </div>
                      <p className="text-[11px] text-slate-400">{m.efeito}</p>
                    </div>
                    <button
                      type="button"
                      disabled={jaTem}
                      onClick={() => adicionarMagia(m)}
                      className={`text-xs px-2.5 py-1.5 rounded-lg font-bold shrink-0 ${
                        jaTem
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                      }`}
                    >
                      {jaTem ? 'Adicionada' : '+ Adicionar'}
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