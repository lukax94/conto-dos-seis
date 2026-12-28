import { useRef } from 'react'
import { supabase } from './supabaseClient'

// Miniatura do avatar da ficha; clicar troca/adiciona a imagem (bucket mapas).
export default function AvatarFicha({ ficha, tamanho = 56, aoAtualizarFicha }) {
  const inputRef = useRef(null)
  async function trocar(e) {
    const arquivo = e.target.files?.[0]
    if (!arquivo || !ficha?.id) return
    const caminho = `avatares/${ficha.id}-${Date.now()}-${arquivo.name}`
    const { error } = await supabase.storage.from('mapas').upload(caminho, arquivo)
    if (error) { window.alert(`Upload do avatar: ${error.message}`); return }
    const url = supabase.storage.from('mapas').getPublicUrl(caminho).data.publicUrl
    await supabase.from('fichas').update({ avatar_url: url }).eq('id', ficha.id)
    aoAtualizarFicha?.({ avatar_url: url })
  }
  return (
    <>
      <button type="button" title="Avatar — clique para adicionar/trocar"
        onClick={(e) => { e.stopPropagation(); inputRef.current?.click() }}
        className="rounded-full overflow-hidden border-2 border-amber-500/60 bg-slate-800 shrink-0 flex items-center justify-center font-black text-amber-300"
        style={{ width: tamanho, height: tamanho }}>
        {ficha?.avatar_url
          ? <img src={ficha.avatar_url} alt={ficha.nome} className="w-full h-full object-cover" />
          : (ficha?.nome || '?').slice(0, 2).toUpperCase()}
      </button>
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={trocar} />
    </>
  )
}
