import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import { ShieldCheck, X } from 'lucide-react'

export default function PainelAdmin({ aoFechar, meuId }) {
  const [usuarios, setUsuarios] = useState([])

  useEffect(() => {
    carregarUsuarios()
  }, [])

  async function carregarUsuarios() {
    const { data } = await supabase
      .from('perfis')
      .select('*')
      .order('created_at', { ascending: true })
    if (data) setUsuarios(data)
  }

  async function alterarRole(id, novaRole) {
    const { error } = await supabase
      .from('perfis')
      .update({ role: novaRole })
      .eq('id', id)

    if (error) {
      alert('Erro ao alterar permissão: ' + error.message)
      return
    }
    carregarUsuarios()
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 z-50">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg max-h-[85vh] flex flex-col p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <h3 className="font-bold text-amber-400 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5" /> Gerenciar Usuários (Admin)
          </h3>
          <button onClick={aoFechar} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-400">
          Novos cadastros entram como <strong>Jogador</strong>. Promova contas para <strong>Mestre</strong> para liberar o Escudo do Mestre e fichas ocultas.
        </p>

        <div className="overflow-y-auto space-y-2 flex-1">
          {usuarios.map((u) => (
            <div
              key={u.id}
              className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-2"
            >
              <div>
                <p className="text-sm font-bold text-slate-100">
                  {u.nome} {u.id === meuId && <span className="text-[10px] text-amber-400">(Você)</span>}
                </p>
                <p className="text-[11px] text-slate-400">{u.email}</p>
              </div>

              <select
                value={u.role}
                disabled={u.id === meuId}
                onChange={(e) => alterarRole(u.id, e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold disabled:opacity-50"
              >
                <option value="JOGADOR">Jogador</option>
                <option value="MESTRE">Mestre</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}