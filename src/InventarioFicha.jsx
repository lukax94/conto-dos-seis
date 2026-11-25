import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import { Coins, PackagePlus, Plus, Minus, Trash2 } from 'lucide-react'

const CATEGORIAS = ['Geral', 'Consumível', 'Chave / Pista', 'Tesouro', 'Material']

export default function InventarioFicha({ ficha, aoAtualizarFicha }) {
  const [itens, setItens] = useState([])
  const [carregando, setCarregando] = useState(true)

  // Campos de inclusão manual de item
  const [nomeItem, setNomeItem] = useState('')
  const [qtdItem, setQtdItem] = useState(1)
  const [categoriaItem, setCategoriaItem] = useState('Geral')
  const [obsItem, setObsItem] = useState('')
  const [salvandoItem, setSalvandoItem] = useState(false)

  // Estado local para entrada manual das moedas
  const [moedas, setMoedas] = useState({
    moedas_ouro: ficha.moedas_ouro ?? 0,
    moedas_prata: ficha.moedas_prata ?? 0,
    moedas_bronze: ficha.moedas_bronze ?? 0,
  })

  useEffect(() => {
    setMoedas({
      moedas_ouro: ficha.moedas_ouro ?? 0,
      moedas_prata: ficha.moedas_prata ?? 0,
      moedas_bronze: ficha.moedas_bronze ?? 0,
    })
  }, [ficha.id, ficha.moedas_ouro, ficha.moedas_prata, ficha.moedas_bronze])

  useEffect(() => {
    buscarItens()

    const canal = supabase
      .channel(`inventario-${ficha.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'inventario', filter: `ficha_id=eq.${ficha.id}` },
        () => {
          buscarItens()
        }
      )
      .subscribe()

    return () => supabase.removeChannel(canal)
  }, [ficha.id])

  async function buscarItens() {
    setCarregando(true)
    const { data, error } = await supabase
      .from('inventario')
      .select('*')
      .eq('ficha_id', ficha.id)
      .order('created_at', { ascending: false })

    if (!error && data) {
      setItens(data)
    }
    setCarregando(false)
  }

  async function salvarMoeda(campo, novoValor) {
    const valorLimpo = Math.max(0, Number(novoValor) || 0)
    setMoedas((prev) => ({ ...prev, [campo]: valorLimpo }))

    const { error } = await supabase
      .from('fichas')
      .update({ [campo]: valorLimpo })
      .eq('id', ficha.id)

    if (error) {
      alert('Erro ao atualizar moedas: ' + error.message)
      return
    }

    if (aoAtualizarFicha) {
      aoAtualizarFicha({ [campo]: valorLimpo })
    }
  }

  async function adicionarItem(e) {
    e.preventDefault()
    if (!nomeItem.trim()) return

    setSalvandoItem(true)
    const { error } = await supabase.from('inventario').insert([
      {
        ficha_id: ficha.id,
        nome: nomeItem.trim(),
        quantidade: Math.max(1, Number(qtdItem) || 1),
        categoria: categoriaItem,
        observacoes: obsItem.trim(),
      },
    ])
    setSalvandoItem(false)

    if (error) {
      alert('Erro ao adicionar item: ' + error.message)
      return
    }

    setNomeItem('')
    setQtdItem(1)
    setObsItem('')
    buscarItens()
  }

  async function alterarQuantidade(item, delta) {
    const novaQtd = item.quantidade + delta
    if (novaQtd <= 0) {
      await removerItem(item.id)
      return
    }

    const { error } = await supabase
      .from('inventario')
      .update({ quantidade: novaQtd })
      .eq('id', item.id)

    if (!error) {
      setItens((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, quantidade: novaQtd } : i))
      )
    }
  }

  async function atualizarObservacao(itemId, novaObs) {
    await supabase
      .from('inventario')
      .update({ observacoes: novaObs })
      .eq('id', itemId)
  }

  async function removerItem(itemId) {
    const { error } = await supabase.from('inventario').delete().eq('id', itemId)
    if (!error) {
      setItens((prev) => prev.filter((i) => i.id !== itemId))
    }
  }

  const cartoesMoeda = [
    {
      campo: 'moedas_ouro',
      label: 'Ouro',
      corTexto: 'text-amber-400',
      borda: 'border-amber-500/30',
    },
    {
      campo: 'moedas_prata',
      label: 'Prata',
      corTexto: 'text-slate-200',
      borda: 'border-slate-600/50',
    },
    {
      campo: 'moedas_bronze',
      label: 'Bronze',
      corTexto: 'text-orange-400',
      borda: 'border-orange-500/30',
    },
  ]

  return (
    <div className="space-y-6">
      {/* CONTROLE DE DINHEIRO */}
      <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <Coins className="w-4 h-4 text-amber-400" /> Dinheiro
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {cartoesMoeda.map(({ campo, label, corTexto, borda }) => {
            const qtd = moedas[campo] ?? 0
            return (
              <div
                key={campo}
                className={`bg-slate-950 border ${borda} rounded-xl p-3 flex flex-col items-center gap-2`}
              >
                <span className={`text-xs font-bold uppercase tracking-wider ${corTexto}`}>
                  {label}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => salvarMoeda(campo, qtd - 1)}
                    className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-200"
                    title={`Remover 1 ${label}`}
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>

                  <input
                    key={`${campo}-${qtd}`}
                    type="number"
                    min="0"
                    defaultValue={qtd}
                    onBlur={(e) => salvarMoeda(campo, e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
                    className={`w-20 bg-slate-900 border border-slate-700 rounded-lg py-1 text-center font-bold text-base ${corTexto} focus:border-amber-400 focus:outline-none`}
                  />

                  <button
                    type="button"
                    onClick={() => salvarMoeda(campo, qtd + 1)}
                    className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-200"
                    title={`Adicionar 1 ${label}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* INVENTÁRIO MANUAL */}
      <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <PackagePlus className="w-4 h-4 text-amber-400" /> Inventário
            <span className="text-[11px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">
              {itens.length}
            </span>
          </h3>
          <span className="text-[11px] text-slate-400">Inclusão livre</span>
        </div>

        {/* Formulário de adição manual */}
        <form onSubmit={adicionarItem} className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <input
              type="text"
              required
              placeholder="Nome do item"
              value={nomeItem}
              onChange={(e) => setNomeItem(e.target.value)}
              className="sm:col-span-6 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-amber-400 focus:outline-none"
            />

            <select
              value={categoriaItem}
              onChange={(e) => setCategoriaItem(e.target.value)}
              className="sm:col-span-4 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm"
            >
              {CATEGORIAS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <input
              type="number"
              min="1"
              value={qtdItem}
              onChange={(e) => setQtdItem(e.target.value)}
              title="Quantidade"
              className="sm:col-span-2 bg-slate-900 border border-slate-700 rounded-lg px-2 py-2 text-sm text-center font-semibold focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              placeholder="Detalhes, efeitos ou anotações do item (opcional)..."
              value={obsItem}
              onChange={(e) => setObsItem(e.target.value)}
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs focus:border-amber-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={salvandoItem}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-lg flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" /> {salvandoItem ? 'Adicionando...' : 'Adicionar Item'}
            </button>
          </div>
        </form>

        {/* Lista de itens */}
        {carregando ? (
          <p className="text-xs text-slate-500 text-center py-4">Carregando inventário...</p>
        ) : itens.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-4">
            Nenhum item no inventário ainda. Adicione acima o que o personagem carregar.
          </p>
        ) : (
          <div className="space-y-2">
            {itens.map((item) => (
              <div
                key={item.id}
                className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-slate-100">{item.nome}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-amber-300">
                      {item.categoria}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => alterarQuantidade(item, -1)}
                      className="p-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-200"
                      title="Diminuir quantidade"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="min-w-[2rem] text-center text-xs font-bold text-slate-100">
                      {item.quantidade}x
                    </span>
                    <button
                      type="button"
                      onClick={() => alterarQuantidade(item, 1)}
                      className="p-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-200"
                      title="Aumentar quantidade"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removerItem(item.id)}
                      className="p-1.5 ml-1 bg-slate-900 hover:bg-rose-950/70 text-slate-400 hover:text-rose-400 rounded transition"
                      title="Remover item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <input
                  key={`obs-${item.id}-${item.observacoes}`}
                  type="text"
                  defaultValue={item.observacoes || ''}
                  placeholder="Adicionar nota..."
                  onBlur={(e) => atualizarObservacao(item.id, e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
                  className="w-full bg-slate-900/60 border border-transparent hover:border-slate-800 focus:border-slate-700 rounded px-2 py-1 text-xs text-slate-400 focus:text-slate-200 focus:outline-none"
                />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}