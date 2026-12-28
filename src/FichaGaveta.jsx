import { useState } from 'react'
import InventarioFicha from './InventarioFicha'
import AnotacoesFicha from './AnotacoesFicha'
import EquipamentosFicha from './EquipamentosFicha'
import GrimorioMagias from './GrimorioMagias'
import PericiasFicha from './PericiasFicha'
import PainelClasseLevelUp from './PainelClasseLevelUp'
import PainelSobrevivencia from './PainelSobrevivencia'

// Ficha do jogador para a gaveta do mapa: mesmas abas/componentes da tela da ficha.
export default function FichaGaveta({ ficha, aoAtualizarFicha }) {
  const [aba, setAba] = useState('ATRIBUTOS')
  if (!ficha) return <p className="text-slate-400 text-sm">Abra uma ficha para vê-la aqui.</p>
  const abas = [
    { id: 'ATRIBUTOS', rotulo: 'Atributos' },
    { id: 'PERICIAS', rotulo: 'Perícias' },
    { id: 'MAGIAS', rotulo: 'Magias' },
    { id: 'EQUIPAMENTOS', rotulo: 'Equipamentos' },
    { id: 'INVENTARIO', rotulo: 'Inventário' },
    { id: 'CLASSE', rotulo: 'Classe' },
    { id: 'ANOTACOES', rotulo: 'Anotações' },
  ]
  return (
    <div className="space-y-3">
      <div>
        <p className="font-bold text-amber-300 text-lg">{ficha.nome}</p>
        <p className="text-slate-400 text-sm">{ficha.classe || ''} {ficha.nivel ? `• Nível ${ficha.nivel}` : ''}</p>
      </div>
      <div className="grid grid-cols-4 gap-1">
        {abas.map((a) => (
          <button key={a.id} type="button" onClick={() => setAba(a.id)}
            className={`py-2 rounded-lg text-xs font-bold transition ${aba === a.id ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
            {a.rotulo}
          </button>
        ))}
      </div>
      {aba === 'ATRIBUTOS' && (
        <div className="space-y-3">
          <div className="text-sm text-slate-200">
            {Object.entries(ficha.atributos || {}).map(([k, v]) => (
              <p key={k} className="flex justify-between border-b border-slate-800 py-1">
                <span className="capitalize">{k}</span>
                <strong>{typeof v === 'object' ? (v?.valor ?? v?.atual ?? '') : v}</strong>
              </p>
            ))}
          </div>
          <PainelSobrevivencia ficha={ficha} aoAtualizarFicha={aoAtualizarFicha} />
        </div>
      )}
      {aba === 'PERICIAS' && <PericiasFicha ficha={ficha} />}
      {aba === 'MAGIAS' && <GrimorioMagias ficha={ficha} />}
      {aba === 'EQUIPAMENTOS' && <EquipamentosFicha ficha={ficha} />}
      {aba === 'INVENTARIO' && <InventarioFicha ficha={ficha} aoAtualizarFicha={aoAtualizarFicha} />}
      {aba === 'CLASSE' && <PainelClasseLevelUp ficha={ficha} aoAtualizarFicha={aoAtualizarFicha} />}
      {aba === 'ANOTACOES' && <AnotacoesFicha ficha={ficha} />}
    </div>
  )
}
