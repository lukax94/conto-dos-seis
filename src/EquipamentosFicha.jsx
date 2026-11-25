import { useState } from 'react'
import { supabase } from './supabaseClient'
import { Sword, Shield, Plus, Trash2, Dices, Flame, Package } from 'lucide-react'

const MATERIAIS = [
  { nome: 'Couro trabalhado', dano: 0, durabilidade: 60, resistencia: 2 },
  { nome: 'Ferro', dano: 4, durabilidade: 80, resistencia: 2 },
  { nome: 'Aço', dano: 6, durabilidade: 90, resistencia: 3 },
  { nome: 'Bronze', dano: 8, durabilidade: 70, resistencia: 3 },
  { nome: 'Prata', dano: 9, durabilidade: 90, resistencia: 3 },
  { nome: 'Prata Sagrada', dano: 11, durabilidade: 110, resistencia: 4 },
  { nome: 'Bronze Fundido', dano: 13, durabilidade: 100, resistencia: 5 },
  { nome: 'Aço Valiriano', dano: 15, durabilidade: 100, resistencia: 4 },
  { nome: 'Vidro Dracônico', dano: 15, durabilidade: 110, resistencia: 0 },
  { nome: 'Mithril', dano: 2, durabilidade: 150, resistencia: 15 },
  { nome: 'Cristal Mágico', dano: 20, durabilidade: 40, resistencia: 0, magico: true },
]

const ARMADURAS = [
  { nome: 'Tecido', rd: 1, peso: 1 },
  { nome: 'Couro', rd: 2, peso: 3 },
  { nome: 'Leve', rd: 3, peso: 5 },
  { nome: 'Média', rd: 5, peso: 9 },
  { nome: 'Pesada', rd: 8, peso: 15 },
]

const ARMAS = [
  // Simples
  { nome: 'Adaga', cat: 'Simples', dano: '1d6+2', peso: 1 },
  { nome: 'Maça', cat: 'Simples', dano: '1d10+2', peso: 2 },
  { nome: 'Machadinha', cat: 'Simples', dano: '1d8+2', peso: 2 },
  { nome: 'Besta curta', cat: 'Simples', dano: '1d8+2', peso: 3 },
  { nome: 'Manopla', cat: 'Simples', dano: '1d8+2', peso: 3 },
  { nome: 'Chicote', cat: 'Simples', dano: '1d6+2', peso: 3 },
  { nome: 'Espada curta', cat: 'Simples', dano: '1d12+3', peso: 4 },
  { nome: 'Martelo leve', cat: 'Simples', dano: '1d10+2', peso: 5 },
  { nome: 'Zarabatana', cat: 'Simples', dano: '6 fixo', peso: 1 },
  { nome: 'Porrete', cat: 'Simples', dano: '1d6+2', peso: 3 },
  { nome: 'Arco simples', cat: 'Simples', dano: '1d10+2', peso: 3 },
  { nome: 'Lâmina arremessável', cat: 'Simples', dano: '6 fixo', peso: 0.5 },
  // Médias
  { nome: 'Clava', cat: 'Média', dano: '2d8+4', peso: 6 },
  { nome: 'Foice', cat: 'Média', dano: '1d12+4', peso: 6 },
  { nome: 'Lança', cat: 'Média', dano: '3d6+4', peso: 7 },
  { nome: 'Katana', cat: 'Média', dano: '3d6+4', peso: 9 },
  { nome: 'Rapieira', cat: 'Média', dano: '2d6+6', peso: 7 },
  { nome: 'Arco Longo', cat: 'Média', dano: '1d10+7', peso: 6 },
  { nome: 'Garrucha', cat: 'Média', dano: '2d10+2', peso: 3 },
  { nome: 'Cimitarra', cat: 'Média', dano: '2d6+4', peso: 8 },
  // Pesadas
  { nome: 'Espada grande', cat: 'Pesada', dano: '2d12+6', peso: 14 },
  { nome: 'Machado grande', cat: 'Pesada', dano: '2d10+6', peso: 12 },
  { nome: 'Martelo', cat: 'Pesada', dano: '1d20+6', peso: 10 },
  { nome: 'Montante', cat: 'Pesada', dano: '2d20+6', peso: 18 },
  { nome: 'Estrela da manhã', cat: 'Pesada', dano: '1d20+6', peso: 12 },
  { nome: 'Espada longa', cat: 'Pesada', dano: '1d20+6', peso: 10 },
]

// Interpreta fórmulas como "2d12+6" ou "6 fixo" e soma o dano do material
function rolarFormulaDano(formula, danoMaterial, critico = false) {
  if (formula.includes('fixo')) {
    const base = parseInt(formula, 10) || 0
    const total = (critico ? base * 2 : base) + danoMaterial
    return { total, detalhes: `${critico ? `${base}x2` : base} (fixo) + ${danoMaterial} (material)` }
  }

  const match = formula.match(/(\d+)d(\d+)(?:\+(\d+))?/)
  if (!match) return { total: danoMaterial, detalhes: `Dano material: ${danoMaterial}` }

  const qtdDados = Number(match[1]) * (critico ? 2 : 1)
  const lados = Number(match[2])
  const bonusFixo = match[3] ? Number(match[3]) : 0

  const rolagens = Array.from({ length: qtdDados }, () => Math.floor(Math.random() * lados) + 1)
  const somaDados = rolagens.reduce((a, b) => a + b, 0)
  const total = somaDados + bonusFixo + danoMaterial

  return {
    total,
    detalhes: `${qtdDados}d${lados} [${rolagens.join(', ')}] + ${bonusFixo} (arma) + ${danoMaterial} (material)`,
  }
}
async function registrarDanoManual(item) {
    const entrada = window.prompt(
      `Dano rolado nos dados físicos para ${item.nome} (${item.danoFormula}):\n(O bônus do material +${item.danoMaterial} será somado automaticamente)`
    )
    if (entrada === null || entrada.trim() === '') return

    const valorDados = Number(entrada)
    if (Number.isNaN(valorDados)) return alert('Digite apenas números.')

    const total = valorDados + item.danoMaterial

    await supabase.from('rolagens').insert([{
      ficha_id: ficha.id,
      personagem_nome: ficha.nome,
      tipo_teste: `Dano (Manual): ${item.nome} (${item.material})`,
      dado_rolado: total,
      alvo: null,
      resultado: 'SUCESSO',
      detalhes: `Dados físicos: ${valorDados} + ${item.danoMaterial} (material) = ${total}${item.magico ? ' • Dano Mágico' : ''}`,
    }])
  }

export default function EquipamentosFicha({ ficha }) {
  if (!ficha) return null

  const [tipoNovo, setTipoNovo] = useState('ARMA')
  const [armaIdx, setArmaIdx] = useState(0)
  const [armaduraIdx, setArmaduraIdx] = useState(0)
  const [materialIdx, setMaterialIdx] = useState(1) // Ferro por padrão

  const equipamentos = Array.isArray(ficha.equipamentos) ? ficha.equipamentos : []
  const pesoTotal = equipamentos.reduce((acc, item) => acc + (Number(item.peso) || 0), 0)

  async function salvarEquipamentos(novaLista, novaArmaduraTotal = null) {
    const update = { equipamentos: novaLista }
    if (novaArmaduraTotal !== null) update.armadura_total = novaArmaduraTotal
    await supabase.from('fichas').update(update).eq('id', ficha.id)
  }

  function adicionarEquipamento() {
    const mat = MATERIAIS[materialIdx]
    const id = Math.random().toString(36).slice(2)

    if (tipoNovo === 'ARMA') {
      const arma = ARMAS[armaIdx]
      const novoItem = {
        id,
        tipo: 'ARMA',
        nome: arma.nome,
        categoria: arma.cat,
        material: mat.nome,
        danoFormula: arma.dano,
        danoMaterial: mat.dano,
        magico: !!mat.magico,
        peso: arma.peso,
        durabilidadeAtual: mat.durabilidade,
        durabilidadeMax: mat.durabilidade,
      }
      salvarEquipamentos([...equipamentos, novoItem])
    } else {
      const armadura = ARMADURAS[armaduraIdx]
      const novoItem = {
        id,
        tipo: 'ARMADURA',
        nome: `Armadura ${armadura.nome}`,
        material: mat.nome,
        rdTotal: armadura.rd + mat.resistencia,
        peso: armadura.peso,
        durabilidadeAtual: mat.durabilidade,
        durabilidadeMax: mat.durabilidade,
        equipada: false,
      }
      salvarEquipamentos([...equipamentos, novoItem])
    }
  }

  function removerItem(itemId) {
    const novaLista = equipamentos.filter((i) => i.id !== itemId)
    const armaduraEquipada = novaLista.find((i) => i.tipo === 'ARMADURA' && i.equipada)
    salvarEquipamentos(novaLista, armaduraEquipada ? armaduraEquipada.rdTotal : 0)
  }

  function alternarEquiparArmadura(itemId) {
    const novaLista = equipamentos.map((item) => {
      if (item.tipo !== 'ARMADURA') return item
      return { ...item, equipada: item.id === itemId ? !item.equipada : false }
    })
    const equipada = novaLista.find((i) => i.tipo === 'ARMADURA' && i.equipada)
    salvarEquipamentos(novaLista, equipada ? equipada.rdTotal : 0)
  }

  function alterarDurabilidade(itemId, delta) {
    const novaLista = equipamentos.map((item) =>
      item.id === itemId
        ? { ...item, durabilidadeAtual: Math.max(0, Math.min(item.durabilidadeMax, item.durabilidadeAtual + delta)) }
        : item
    )
    salvarEquipamentos(novaLista)
  }

  async function rolarDanoArma(item, critico = false) {
    const { total, detalhes } = rolarFormulaDano(item.danoFormula, item.danoMaterial, critico)
    await supabase.from('rolagens').insert([{
      ficha_id: ficha.id,
      personagem_nome: ficha.nome,
      tipo_teste: `Dano${critico ? ' CRÍTICO' : ''}: ${item.nome} (${item.material})`,
      dado_rolado: total,
      alvo: null,
      resultado: critico ? 'CRITICO' : 'SUCESSO',
      detalhes: `${detalhes}${item.magico ? ' • Dano Mágico' : ''}`,
    }])
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Package className="w-4 h-4 text-amber-400" />
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
            Equipamentos ({equipamentos.length})
          </h3>
        </div>
        <span className="text-xs text-slate-400">
          Peso Total: <strong className="text-slate-200">{pesoTotal} kg</strong> • RD Atual: <strong className="text-emerald-400">{ficha.armadura_total}</strong>
        </span>
      </div>

      {/* Formulário para Adicionar Arma ou Armadura */}
      <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl grid grid-cols-1 sm:grid-cols-4 gap-2">
        <select
          value={tipoNovo}
          onChange={(e) => setTipoNovo(e.target.value)}
          className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs"
        >
          <option value="ARMA">Arma</option>
          <option value="ARMADURA">Armadura</option>
        </select>

        {tipoNovo === 'ARMA' ? (
          <select
            value={armaIdx}
            onChange={(e) => setArmaIdx(Number(e.target.value))}
            className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs"
          >
            {ARMAS.map((a, idx) => (
              <option key={a.nome} value={idx}>
                {a.nome} ({a.dano})
              </option>
            ))}
          </select>
        ) : (
          <select
            value={armaduraIdx}
            onChange={(e) => setArmaduraIdx(Number(e.target.value))}
            className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs"
          >
            {ARMADURAS.map((a, idx) => (
              <option key={a.nome} value={idx}>
                {a.nome} (RD +{a.rd})
              </option>
            ))}
          </select>
        )}

        <select
          value={materialIdx}
          onChange={(e) => setMaterialIdx(Number(e.target.value))}
          className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs"
        >
          {MATERIAIS.map((m, idx) => (
            <option key={m.nome} value={idx}>
              {m.nome} (Dano +{m.dano} / Res +{m.resistencia})
            </option>
          ))}
        </select>

        <button
          onClick={adicionarEquipamento}
          className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-3 py-1.5 rounded-lg flex items-center justify-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> Adicionar
        </button>
      </div>

      {/* Lista de Equipamentos */}
      {equipamentos.length === 0 ? (
        <p className="text-xs text-slate-500 text-center py-2">
          Nenhum equipamento adicionado ainda.
        </p>
      ) : (
        <div className="space-y-2.5">
          {equipamentos.map((item) => (
            <div
              key={item.id}
              className={`bg-slate-950 border rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                item.equipada ? 'border-emerald-500/60' : 'border-slate-800'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  {item.tipo === 'ARMA' ? (            
                    <Sword className="w-4 h-4 text-amber-400" />
                  ) : (
                    <Shield className="w-4 h-4 text-emerald-400" />
                  )}
                  <span className="font-bold text-sm text-slate-100">{item.nome}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    {item.material}
                  </span>
                  {item.tipo === 'ARMA' ? (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-bold">
                      {item.danoFormula} + {item.danoMaterial}
                    </span>
                  ) : (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-bold">
                      RD {item.rdTotal}
                    </span>
                  )}
                  <button
  onClick={() => registrarDanoManual(item)}
  className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-2.5 py-1.5 rounded-lg"
  title="Digitar o dano rolado no dado físico"
>
  Manual
</button>
                </div>

                {/* Durabilidade e Peso */}
                <div className="flex items-center gap-3 text-[11px] text-slate-400">
                  <span>Peso: {item.peso} kg</span>
                  <div className="flex items-center gap-1">
                    <span>Durabilidade:</span>
                    <button onClick={() => alterarDurabilidade(item.id, -5)} className="px-1.5 bg-slate-800 rounded">-5</button>
                    <span className={item.durabilidadeAtual <= 15 ? 'text-rose-400 font-bold' : 'text-slate-200'}>
                      {item.durabilidadeAtual}/{item.durabilidadeMax}
                    </span>
                    <button onClick={() => alterarDurabilidade(item.id, 5)} className="px-1.5 bg-slate-800 rounded">+5</button>
                  </div>
                </div>
              </div>

              {/* Ações do Item */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {item.tipo === 'ARMA' ? (
                  <>
                    <button
                      onClick={() => rolarDanoArma(item, false)}
                      className="text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1"
                    >
                      <Dices className="w-3.5 h-3.5" /> Rolar Dano
                    </button>
                    <button
                      onClick={() => rolarDanoArma(item, true)}
                      className="text-xs bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1"
                      title="Dobra os dados da arma no Acerto Crítico"
                    >
                      <Flame className="w-3.5 h-3.5" /> Crítico
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => alternarEquiparArmadura(item.id)}
                    className={`text-xs font-bold px-3 py-1.5 rounded-lg ${
                      item.equipada
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                    }`}
                  >
                    {item.equipada ? '✓ Equipada' : 'Equipar'}
                  </button>
                )}

                <button
                  onClick={() => removerItem(item.id)}
                  className="p-1.5 bg-slate-800 hover:bg-rose-900/60 text-slate-400 hover:text-rose-300 rounded-lg"
                  title="Remover equipamento"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}