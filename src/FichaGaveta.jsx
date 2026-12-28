import { useState } from 'react'
import InventarioFicha from './InventarioFicha'
import AnotacoesFicha from './AnotacoesFicha'
import EquipamentosFicha from './EquipamentosFicha'
import GrimorioMagias from './GrimorioMagias'
import PericiasFicha from './PericiasFicha'
import PainelClasseLevelUp from './PainelClasseLevelUp'
import PainelSobrevivencia from './PainelSobrevivencia'
import AvatarFicha from './AvatarFicha'

// Ficha do jogador para a gaveta do mapa: mesmas abas/componentes da tela da ficha.
export default function FichaGaveta({ ficha, aoAtualizarFicha, aoEnviarIniciativa, iniciativaBase = 0, ehMeuTurno = false, aoRolarAtributo }) {
  const [aba, setAba] = useState('ATRIBUTOS')
  const [dadoFisico, setDadoFisico] = useState('')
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
    <div className={`space-y-3 rounded-2xl p-2 ${ehMeuTurno ? 'turno-atual border-2 border-amber-400 bg-amber-500/10' : ''}`}>
      {ehMeuTurno && <p className="text-amber-300 font-black text-center">⚔️ É o seu turno!</p>}
      <div className="flex items-center gap-3">
        <AvatarFicha ficha={ficha} aoAtualizarFicha={aoAtualizarFicha} />
        <div>
        <p className="font-bold text-amber-300 text-lg">{ficha.nome}</p>
        <p className="text-slate-400 text-sm">{ficha.classe || ''} {ficha.nivel ? `• Nível ${ficha.nivel}` : ''}</p>
        </div>
      </div>
      {ficha.tipo === 'JOGADOR' && aoEnviarIniciativa && (
        <div className="bg-slate-900 border border-amber-500/30 rounded-xl p-3 space-y-2 text-xs">
          <p className="font-bold text-amber-300">⚔️ Iniciativa (INI {iniciativaBase})</p>
          <div className="flex flex-wrap gap-2">
            <button type="button"
              onClick={() => aoEnviarIniciativa(Math.floor(Math.random() * 10) + 1 + iniciativaBase, false)}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg">
              🎲 Rolar Iniciativa (1d10)
            </button>
            <input type="number" min="1" max="10" placeholder="Dado físico" value={dadoFisico}
              onChange={(e) => setDadoFisico(e.target.value)}
              className="w-24 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-center font-bold text-emerald-300" />
            <button type="button" onClick={() => aoEnviarIniciativa(dadoFisico, true)}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-2.5 py-1.5 rounded-lg">
              Enviar Físico
            </button>
          </div>
        </div>
      )}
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
            {[
              ['forca', 'Força'], ['destreza', 'Destreza'], ['habilidade', 'Habilidade'],
              ['vitalidade', 'Vitalidade'], ['resistencia', 'Resistência'], ['inteligencia', 'Inteligência'],
              ['percepcao', 'Percepção'], ['iniciativa', 'Iniciativa'], ['mira', 'Mira'],
              ['mana', 'Mana'], ['magia', 'Magia'], ['fe', 'Fé'], ['carisma', 'Carisma'],
            ].map(([k, rotulo]) => (
              <p key={k} className="flex justify-between items-center border-b border-slate-800 py-1 gap-2">
                <span>{rotulo}</span>
                <span className="flex items-center gap-2">
                  <strong>{k === 'iniciativa' ? iniciativaBase : (ficha[k] ?? (ficha.tipo === 'CRIATURA' ? 9 : 8))}</strong>
                  {aoRolarAtributo && !['vitalidade', 'mana'].includes(k) && (
                    <button type="button" onClick={() => aoRolarAtributo(k, rotulo)}
                      className="text-[11px] bg-amber-500/15 hover:bg-amber-500/30 text-amber-400 px-2 py-1 rounded-lg font-semibold">
                      🎲 Rolar
                    </button>
                  )}
                </span>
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
