import { useState } from 'react'
import { supabase } from './supabaseClient'
import { X, Award, Plus } from 'lucide-react'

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

export default function AssistentePericia({ ficha, aoFechar, aoSalvar }) {
  const [nome, setNome] = useState('')
  const [custoSp, setCustoSp] = useState(1)
  const [custoPm, setCustoPm] = useState(0)
  const [atributo, setAtributo] = useState('')
  const [descricao, setDescricao] = useState('')
  const [adicionarNaFicha, setAdicionarNaFicha] = useState(true)
  const [descontarSp, setDescontarSp] = useState(false)
  const [salvando, setSalvando] = useState(false)

  async function salvarPericia(e) {
    e.preventDefault()
    if (!nome.trim()) return alert('Digite o nome da perícia.')

    setSalvando(true)

    const spValor = Math.max(0, Number(custoSp) || 0)
    const pmValor = Math.max(0, Number(custoPm) || 0)

    const registroCompendio = {
      nome: nome.trim(),
      custo_sp: spValor,
      custo_pm: pmValor,
      atributo: atributo || null,
      descricao: descricao.trim(),
    }

    const { data: inserida, error } = await supabase
      .from('pericias')
      .insert([registroCompendio])
      .select()
      .single()

    if (error) {
      setSalvando(false)
      alert('Erro ao salvar no Livro de Perícias: ' + error.message)
      return
    }

    if (adicionarNaFicha && ficha) {
      const listaAtual = Array.isArray(ficha.pericias) ? ficha.pericias : []
      const novaNaFicha = {
        id: Math.random().toString(36).slice(2),
        compendioId: inserida?.id ?? null,
        nome: nome.trim(),
        custoSp: spValor,
        custoPm: pmValor,
        atributo,
        descricao: descricao.trim(),
      }

      const updates = {
        pericias: [...listaAtual, novaNaFicha],
      }

      if (descontarSp && spValor > 0) {
        const spAtual = ficha.sp_disponivel ?? 0
        updates.sp_disponivel = Math.max(0, spAtual - spValor)
      }

      const { error: errFicha } = await supabase
        .from('fichas')
        .update(updates)
        .eq('id', ficha.id)

      if (errFicha) {
        setSalvando(false)
        alert('Perícia salva no livro, mas erro ao adicionar na ficha: ' + errFicha.message)
        return
      }
    }

    setSalvando(false)
    aoSalvar()
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 z-50">
      <form
        onSubmit={salvarPericia}
        className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col p-4 space-y-4 overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="font-bold text-purple-400 flex items-center gap-2">
              <Award className="w-5 h-5" /> Assistente de Perícia (Mestre/Admin)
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
          <label className="text-xs text-slate-400 block mb-1">Nome da Perícia</label>
          <input
            type="text"
            required
            placeholder="Ex: Furtividade, Investigação, Golpe Preciso..."
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-purple-400 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Atributo de Teste</label>
            <select
              value={atributo}
              onChange={(e) => setAtributo(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
            >
              {ATRIBUTOS_OPCOES.map((a) => (
                <option key={a.key} value={a.key}>{a.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Custo em SP</label>
            <input
              type="number"
              min="0"
              value={custoSp}
              onChange={(e) => setCustoSp(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-center font-bold focus:border-purple-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Custo em PM</label>
            <input
              type="number"
              min="0"
              value={custoPm}
              onChange={(e) => setCustoPm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-center font-bold text-sky-400 focus:border-purple-400 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-xs text-slate-400 block mb-1">Descrição / Efeito</label>
          <textarea
            rows={3}
            required
            placeholder="Descreva o efeito, regra ou bônus concedido..."
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-purple-400 focus:outline-none resize-y"
          />
        </div>

        {ficha && (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer text-slate-200">
              <input
                type="checkbox"
                checked={adicionarNaFicha}
                onChange={(e) => setAdicionarNaFicha(e.target.checked)}
                className="rounded border-slate-700 bg-slate-900 text-purple-500"
              />
              Adicionar também na ficha <strong>{ficha.nome}</strong>
            </label>

            {adicionarNaFicha && (
              <label className="flex items-center gap-2 cursor-pointer text-slate-400 pl-5">
                <input
                  type="checkbox"
                  checked={descontarSp}
                  onChange={(e) => setDescontarSp(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-900 text-purple-500"
                />
                Descontar custo em SP ({ficha.sp_disponivel ?? 0} SP disponíveis)
              </label>
            )}
          </div>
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
            className="text-xs bg-purple-500 hover:bg-purple-400 text-slate-950 font-bold px-4 py-2 rounded-lg flex items-center gap-1 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" /> {salvando ? 'Salvando...' : 'Salvar Perícia'}
          </button>
        </div>
      </form>
    </div>
  )
}