import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import { BookOpen, Sparkles, Plus, Trash2, Search, Zap, X } from 'lucide-react'

const CUSTO_POR_CIRCULO = { 0: 0, 1: 3, 2: 5, 3: 8, 4: 11, 5: 15 }

export default function GrimorioMagias({ ficha }) {
  const [compendio, setCompendio] = useState([])
  const [abertoCompendio, setAbertoCompendio] = useState(false)
  const [busca, setBusca] = useState('')
  const [filtroTipo, setFiltroTipo] = useState('TODOS')
  const [filtroCirculo, setFiltroCirculo] = useState('TODOS')
  if (!ficha) return null

  const magiasDaFicha = Array.isArray(ficha.magias) ? ficha.magias : []

  useEffect(() => {
    if (abertoCompendio && compendio.length === 0) {
      buscarCompendio()
    }
  }, [abertoCompendio])

  async function buscarCompendio() {
    const { data } = await supabase
      .from('magias')
      .select('*')
      .order('circulo', { ascending: true })
      .order('nome', { ascending: true })
    if (data) setCompendio(data)
  }

  async function adicionarMagia(magia) {
    if (magiasDaFicha.some((m) => m.id === magia.id)) return
    const novas = [...magiasDaFicha, magia]
    await supabase.from('fichas').update({ magias: novas }).eq('id', ficha.id)
  }

  async function removerMagia(magiaId) {
    const novas = magiasDaFicha.filter((m) => m.id !== magiaId)
    await supabase.from('fichas').update({ magias: novas }).eq('id', ficha.id)
  }

  async function conjurarMagia(magia, circuloUsado) {
    const custo = CUSTO_POR_CIRCULO[circuloUsado] ?? magia.custo_pm
    if (ficha.pm_atual < custo) {
      alert(`Mana insuficiente! Precisa de ${custo} PM e você tem ${ficha.pm_atual} PM.`)
      return
    }
    async function conjurarManual(magia) {
    const custoTexto = window.prompt(
      `Conjurar "${magia.nome}" (Manual).\nQuantos PM deseja gastar? (Padrão: ${magia.custo_pm})`,
      String(magia.custo_pm)
    )
    if (custoTexto === null) return
    const custo = Math.max(0, Number(custoTexto) || 0)

    if (ficha.pm_atual < custo) {
      alert(`Mana insuficiente! Precisa de ${custo} PM e você tem ${ficha.pm_atual} PM.`)
      return
    }

    const resultadoManual = window.prompt(
      `Opcional: digite o valor de dano/cura rolado nos dados físicos (ou deixe vazio):`,
      ''
    )
    if (resultadoManual === null) return

    if (custo > 0) {
      await supabase.from('fichas').update({ pm_atual: ficha.pm_atual - custo }).eq('id', ficha.id)
    }

    await supabase.from('rolagens').insert([{
      ficha_id: ficha.id,
      personagem_nome: ficha.nome,
      tipo_teste: `Magia (Manual): ${magia.nome}`,
      dado_rolado: resultadoManual ? Number(resultadoManual) || custo : custo,
      alvo: magia.circulo,
      resultado: 'SUCESSO',
      detalhes: `${custo} PM gastos${resultadoManual ? ` • Rolagem física: ${resultadoManual}` : ''} • ${magia.efeito}`,
    }])
  }

    // Calcula penalidade de Salva (Magia para Arcana/Natureza, Fé para Divina)
    const atributoBase = magia.tipo === 'Divina' ? ficha.fe : ficha.magia
    const penalidadeSalva = atributoBase >= 16 ? -4 : atributoBase >= 12 ? -2 : 0
    const aprimorou = circuloUsado > magia.circulo

    const textoSalva =
      magia.salva && magia.salva !== '—'
        ? `Salva: ${magia.salva}${penalidadeSalva < 0 ? ` (${penalidadeSalva} no atributo do alvo)` : ''}`
        : 'Sem salva'

    const detalhes = `${magia.efeito} | ${textoSalva}${
      aprimorou ? ` | Aprimorada para ${circuloUsado}º círculo (+${circuloUsado - magia.circulo} aprimoramento)` : ''
    }`

    // 1. Desconta a Mana
    await supabase
      .from('fichas')
      .update({ pm_atual: ficha.pm_atual - custo })
      .eq('id', ficha.id)

    // 2. Registra a conjuração no feed ao vivo da mesa
    await supabase.from('rolagens').insert([{
      ficha_id: ficha.id,
      personagem_nome: ficha.nome,
      tipo_teste: `Magia: ${magia.nome} (${circuloUsado === 0 ? 'Truque' : `${circuloUsado}º Círculo`})`,
      dado_rolado: custo,
      alvo: circuloUsado,
      resultado: 'SUCESSO',
      detalhes: `${custo} PM gastos • ${detalhes}`,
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
        </div>
        <button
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
          {magiasDaFicha.map((m) => (
            <div key={m.id} className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-slate-100">{m.nome}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-sky-300 font-semibold">
                      {m.circulo === 0 ? 'Truque' : `${m.circulo}º Círculo`} • {m.custo_pm} PM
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
                  onClick={() => conjurarMagia(m, m.circulo)}
                  className="text-xs bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold px-3 py-1 rounded-lg flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Conjurar ({m.custo_pm} PM)
                </button>
                <button
  onClick={() => conjurarManual(m)}
  className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded-lg"
  title="Gastar PM customizado e registrar rolagem física"
>
  Manual
</button>

                {/* Se for magia de círculo 1 a 4, oferece botão rápido de Aprimorar */}
                {m.circulo >= 1 && m.circulo < 5 && (
                  <button
                    onClick={() => conjurarMagia(m, m.circulo + 1)}
                    className="text-xs bg-slate-800 hover:bg-amber-500/20 text-amber-300 border border-slate-700 px-2.5 py-1 rounded-lg flex items-center gap-1"
                    title="Paga o custo do círculo acima para +1 dado, +1 alvo ou +2 turnos"
                  >
                    <Zap className="w-3 h-3" /> Aprimorar ({m.circulo + 1}º • {CUSTO_POR_CIRCULO[m.circulo + 1]} PM)
                  </button>
                )}
              </div>
            </div>
          ))}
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
              <button onClick={() => setAbertoCompendio(false)} className="text-slate-400 hover:text-white">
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
                return (
                  <div key={m.id} className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-xs text-slate-100">{m.nome}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-sky-300">
                          {m.circulo === 0 ? 'Truque' : `${m.circulo}º`} • {m.custo_pm} PM
                        </span>
                        <span className="text-[10px] text-slate-400">{m.tipo}{m.bardo ? ' 🎵' : ''}</span>
                      </div>
                      <p className="text-[11px] text-slate-400">{m.efeito}</p>
                    </div>
                    <button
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