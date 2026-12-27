import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import { Sparkles, X } from 'lucide-react'

export default function AssistenteHabilidadePersonalizada({
  ficha,
  habilidadeInicial = null,
  nivelOrigem = null,
  aoFechar,
  aoSalvar,
}) {
  const editando = Boolean(habilidadeInicial?.id)

  const [nome, setNome] = useState('')
  const [custoPm, setCustoPm] = useState(0)
  const [atributoChave, setAtributoChave] = useState('magia')
  const [tipoAcao, setTipoAcao] = useState('Principal')
  const [descricao, setDescricao] = useState('')
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    if (habilidadeInicial) {
      setNome(habilidadeInicial.nome || '')
      setCustoPm(Number(habilidadeInicial.custo_pm ?? habilidadeInicial.custoPm ?? 0) || 0)
      setAtributoChave(habilidadeInicial.atributo_chave || 'magia')
      setTipoAcao(habilidadeInicial.tipo_acao || 'Principal')
      setDescricao(habilidadeInicial.descricao || '')
    } else {
      setNome('')
      setCustoPm(0)
      setAtributoChave('magia')
      setTipoAcao('Principal')
      setDescricao(nivelOrigem ? `Habilidade obtida no Nível ${nivelOrigem}.` : '')
    }
  }, [habilidadeInicial, nivelOrigem, ficha?.id])

  async function handleSalvar(e) {
    e.preventDefault()
    if (!nome.trim() || !ficha?.id) return

    const atual = Array.isArray(ficha.habilidades_personalizadas)
      ? ficha.habilidades_personalizadas
      : []

    const dadosHab = {
      id: habilidadeInicial?.id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
      nome: nome.trim(),
      custo_pm: Math.max(0, Number(custoPm) || 0),
      atributo_chave: atributoChave,
      tipo_acao: tipoAcao,
      descricao: descricao.trim(),
      nivel_origem: habilidadeInicial?.nivel_origem ?? nivelOrigem ?? ficha.nivel ?? null,
    }

    const novaLista = editando
      ? atual.map((h) => (h.id === habilidadeInicial.id ? { ...h, ...dadosHab } : h))
      : [...atual, dadosHab]

    setSalvando(true)
    const { error } = await supabase
      .from('fichas')
      .update({ habilidades_personalizadas: novaLista })
      .eq('id', ficha.id)
    setSalvando(false)

    if (error) {
      alert('Erro ao salvar habilidade: ' + error.message)
      return
    }

    aoSalvar?.(novaLista, dadosHab)
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="font-bold text-amber-400 flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              {editando ? 'Editar Habilidade Personalizada' : 'Nova Habilidade Personalizada'}
            </h3>
            {nivelOrigem && !editando && (
              <p className="text-[11px] text-slate-400 mt-0.5">
                Vinculada ao Nível {nivelOrigem} de {ficha?.classe}
              </p>
            )}
          </div>
          <button type="button" onClick={aoFechar} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSalvar} className="space-y-3 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">Nome da habilidade</label>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Corte da Aurora"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 focus:border-amber-400 focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-slate-400 mb-1">Custo (PM)</label>
              <input
                type="number"
                min="0"
                value={custoPm}
                onChange={(e) => setCustoPm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Atributo</label>
              <select
                value={atributoChave}
                onChange={(e) => setAtributoChave(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2"
              >
                <option value="forca">Força</option>
                <option value="destreza">Destreza</option>
                <option value="habilidade">Habilidade</option>
                <option value="resistencia">Resistência</option>
                <option value="inteligencia">Inteligência</option>
                <option value="percepcao">Percepção</option>
                <option value="mira">Mira</option>
                <option value="magia">Magia</option>
                <option value="fe">Fé</option>
                <option value="carisma">Carisma</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Tipo de ação</label>
              <select
                value={tipoAcao}
                onChange={(e) => setTipoAcao(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2"
              >
                <option value="Principal">Principal</option>
                <option value="Bônus">Bônus</option>
                <option value="Reação">Reação</option>
                <option value="Passiva">Passiva</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-400 mb-1">Descrição / Efeito</label>
            <textarea
              rows={3}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Descreva o efeito, alvo, alcance ou condição..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={aoFechar} className="bg-slate-800 px-4 py-2 rounded-lg">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-lg disabled:opacity-50"
            >
              {salvando ? 'Salvando...' : editando ? 'Salvar Alterações' : 'Salvar Habilidade'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}