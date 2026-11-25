import { useState } from 'react'
import { supabase } from './supabaseClient'
import { X, Sparkles, Plus } from 'lucide-react'

const CUSTO_POR_CIRCULO = { 0: 0, 1: 3, 2: 5, 3: 8, 4: 11, 5: 15 }
const TIPOS_MAGIA = ['Arcana', 'Divina', 'Natureza']

export default function AssistenteMagia({ ficha, aoFechar, aoSalvar }) {
  const [nome, setNome] = useState('')
  const [circulo, setCirculo] = useState(1)
  const [custoPm, setCustoPm] = useState(CUSTO_POR_CIRCULO[1])
  const [tipo, setTipo] = useState('Arcana')
  const [bardo, setBardo] = useState(false)
  const [alcance, setAlcance] = useState('')
  const [duracao, setDuracao] = useState('')
  const [salva, setSalva] = useState('—')
  const [efeito, setEfeito] = useState('')
  const [adicionarNaFicha, setAdicionarNaFicha] = useState(true)
  const [salvando, setSalvando] = useState(false)

  function aoMudarCirculo(novoCirculo) {
    const num = Number(novoCirculo)
    setCirculo(num)
    setCustoPm(CUSTO_POR_CIRCULO[num] ?? 0)
  }

  async function salvarMagia(e) {
    e.preventDefault()
    if (!nome.trim()) return alert('Digite o nome da magia.')

    setSalvando(true)

    const registro = {
      nome: nome.trim(),
      circulo: Number(circulo),
      custo_pm: Math.max(0, Number(custoPm) || 0),
      tipo,
      bardo: Boolean(bardo),
      alcance: alcance.trim() || '—',
      duracao: duracao.trim() || '—',
      salva: salva.trim() || '—',
      efeito: efeito.trim(),
    }

    const { data: inserida, error } = await supabase
      .from('magias')
      .insert([registro])
      .select()
      .single()

    if (error) {
      setSalvando(false)
      alert('Erro ao salvar no Livro de Magias: ' + error.message)
      return
    }

    if (adicionarNaFicha && ficha) {
      const listaAtual = Array.isArray(ficha.magias) ? ficha.magias : []
      const magiaComId = {
        ...registro,
        id: inserida?.id ?? Math.random().toString(36).slice(2),
      }
      const jaTem = listaAtual.some((m) => m.id === magiaComId.id)

      if (!jaTem) {
        const { error: errFicha } = await supabase
          .from('fichas')
          .update({ magias: [...listaAtual, magiaComId] })
          .eq('id', ficha.id)

        if (errFicha) {
          setSalvando(false)
          alert('Magia salva no livro, mas erro ao adicionar na ficha: ' + errFicha.message)
          return
        }
      }
    }

    setSalvando(false)
    aoSalvar()
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 z-50">
      <form
        onSubmit={salvarMagia}
        className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col p-4 space-y-4 overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="font-bold text-sky-400 flex items-center gap-2">
              <Sparkles className="w-5 h-5" /> Assistente de Magia (Mestre/Admin)
            </h2>
            {ficha && (
              <p className="text-[11px] text-slate-400">
                Ficha ativa: <strong className="text-slate-200">{ficha.nome}</strong>
              </p>
            )}
          </div>
          <button type="button" onClick={aoFechar} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <label className="text-xs text-slate-400 block mb-1">Nome da Magia</label>
          <input
            type="text"
            required
            placeholder="Ex: Lança Arcana, Bênção da Aurora..."
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-sky-400 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Círculo</label>
            <select
              value={circulo}
              onChange={(e) => aoMudarCirculo(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
            >
              <option value={0}>0 — Truque</option>
              <option value={1}>1º Círculo</option>
              <option value={2}>2º Círculo</option>
              <option value={3}>3º Círculo</option>
              <option value={4}>4º Círculo</option>
              <option value={5}>5º Círculo</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Custo (PM)</label>
            <input
              type="number"
              min="0"
              value={custoPm}
              onChange={(e) => setCustoPm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-center font-bold text-sky-400 focus:border-sky-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Tipo</label>
            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
            >
              {TIPOS_MAGIA.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Alcance</label>
            <input
              type="text"
              placeholder="Ex: 18m / Toque"
              value={alcance}
              onChange={(e) => setAlcance(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-sky-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Duração</label>
            <input
              type="text"
              placeholder="Ex: Instantânea / 3 turnos"
              value={duracao}
              onChange={(e) => setDuracao(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-sky-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Salva</label>
            <input
              type="text"
              placeholder="Ex: Destreza, Resistência, —"
              value={salva}
              onChange={(e) => setSalva(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-sky-400 focus:outline-none"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-200">
          <input
            type="checkbox"
            checked={bardo}
            onChange={(e) => setBardo(e.target.checked)}
            className="rounded border-slate-700 bg-slate-900 text-sky-500"
          />
          Pertence à Lista do Bardo 🎵
        </label>

        <div>
          <label className="text-xs text-slate-400 block mb-1">Efeito</label>
          <textarea
            rows={3}
            required
            placeholder="Descreva dano, cura, condições, aprimoramentos..."
            value={efeito}
            onChange={(e) => setEfeito(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-sky-400 focus:outline-none resize-y"
          />
        </div>

        {ficha && (
          <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-200 bg-slate-950 border border-slate-800 rounded-xl p-3">
            <input
              type="checkbox"
              checked={adicionarNaFicha}
              onChange={(e) => setAdicionarNaFicha(e.target.checked)}
              className="rounded border-slate-700 bg-slate-900 text-sky-500"
            />
            Adicionar também ao grimório de <strong>{ficha.nome}</strong>
          </label>
        )}

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={aoFechar}
            className="text-xs bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={salvando}
            className="text-xs bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold px-4 py-2 rounded-lg flex items-center gap-1 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" /> {salvando ? 'Salvando...' : 'Salvar Magia'}
          </button>
        </div>
      </form>
    </div>
  )
}