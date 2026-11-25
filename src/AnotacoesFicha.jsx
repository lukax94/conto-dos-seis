import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import { NotebookPen, ImagePlus, Trash2, X, Maximize2 } from 'lucide-react'

const BUCKET_NAME = 'anotacoes-imagens'
const MAX_TAMANHO_MB = 5

export default function AnotacoesFicha({ ficha }) {
  const [anotacoes, setAnotacoes] = useState([])
  const [carregando, setCarregando] = useState(true)

  const [titulo, setTitulo] = useState('')
  const [conteudo, setConteudo] = useState('')
  const [arquivoImagem, setArquivoImagem] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [salvando, setSalvando] = useState(false)
  const [imagemAmpliada, setImagemAmpliada] = useState(null)

  useEffect(() => {
    buscarAnotacoes()

    const canal = supabase
      .channel(`anotacoes-${ficha.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'anotacoes', filter: `ficha_id=eq.${ficha.id}` },
        () => {
          buscarAnotacoes()
        }
      )
      .subscribe()

    return () => supabase.removeChannel(canal)
  }, [ficha.id])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  async function buscarAnotacoes() {
    setCarregando(true)
    const { data, error } = await supabase
      .from('anotacoes')
      .select('*')
      .eq('ficha_id', ficha.id)
      .order('created_at', { ascending: false })

    if (!error && data) {
      setAnotacoes(data)
    }
    setCarregando(false)
  }

  function selecionarImagem(e) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Selecione apenas arquivos de imagem (PNG, JPG, WEBP, etc.).')
      e.target.value = ''
      return
    }

    if (file.size > MAX_TAMANHO_MB * 1024 * 1024) {
      alert(`A imagem deve ter no máximo ${MAX_TAMANHO_MB} MB.`)
      e.target.value = ''
      return
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setArquivoImagem(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  function limparImagemSelecionada() {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setArquivoImagem(null)
    setPreviewUrl(null)
  }

  async function criarAnotacao(e) {
    e.preventDefault()
    if (!conteudo.trim()) return

    setSalvando(true)
    let imagemUrl = null
    let imagemPath = null

    try {
      if (arquivoImagem) {
        const extensao = arquivoImagem.name.split('.').pop() || 'jpg'
        const nomeArquivo = `${ficha.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extensao}`

        const { error: uploadError } = await supabase.storage
          .from(BUCKET_NAME)
          .upload(nomeArquivo, arquivoImagem, {
            cacheControl: '3600',
            upsert: false,
          })

        if (uploadError) {
          throw new Error('Falha ao enviar imagem: ' + uploadError.message)
        }

        const { data: urlData } = supabase.storage
          .from(BUCKET_NAME)
          .getPublicUrl(nomeArquivo)

        imagemUrl = urlData?.publicUrl || null
        imagemPath = nomeArquivo
      }

      const { error: insertError } = await supabase.from('anotacoes').insert([
        {
          ficha_id: ficha.id,
          titulo: titulo.trim(),
          conteudo: conteudo.trim(),
          imagem_url: imagemUrl,
          imagem_path: imagemPath,
        },
      ])

      if (insertError) {
        throw new Error('Falha ao salvar anotação: ' + insertError.message)
      }

      setTitulo('')
      setConteudo('')
      limparImagemSelecionada()
      buscarAnotacoes()
    } catch (err) {
      alert(err.message)
    } finally {
      setSalvando(false)
    }
  }

  async function excluirAnotacao(nota) {
    const confirmou = window.confirm('Deseja excluir esta anotação?')
    if (!confirmou) return

    if (nota.imagem_path) {
      await supabase.storage.from(BUCKET_NAME).remove([nota.imagem_path])
    }

    const { error } = await supabase.from('anotacoes').delete().eq('id', nota.id)
    if (error) {
      alert('Erro ao excluir anotação: ' + error.message)
      return
    }

    setAnotacoes((prev) => prev.filter((n) => n.id !== nota.id))
  }

  return (
    <div className="space-y-6">
      <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <NotebookPen className="w-4 h-4 text-amber-400" /> Anotações da Campanha
            <span className="text-[11px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">
              {anotacoes.length}
            </span>
          </h3>
          <span className="text-[11px] text-slate-400">Eventos, pistas e imagens</span>
        </div>

        {/* Formulário de nova anotação */}
        <form onSubmit={criarAnotacao} className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-3">
          <input
            type="text"
            placeholder="Título ou assunto (opcional — ex: Encontro na Taverna, Pista do Culto...)"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-amber-400 focus:outline-none"
          />

          <textarea
            rows={3}
            required
            placeholder="Escreva o que aconteceu, detalhes de uma cena, falas de NPCs ou lembretes importantes..."
            value={conteudo}
            onChange={(e) => setConteudo(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-amber-400 focus:outline-none resize-y"
          />

          {/* Anexo de imagem */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="cursor-pointer text-xs bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-700 px-3 py-2 rounded-lg flex items-center gap-1.5 transition">
              <ImagePlus className="w-4 h-4" />
              {arquivoImagem ? 'Trocar imagem anexada' : 'Anexar imagem'}
              <input
                type="file"
                accept="image/*"
                onChange={selecionarImagem}
                className="hidden"
              />
            </label>

            <button
              type="submit"
              disabled={salvando}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-lg disabled:opacity-50"
            >
              {salvando ? 'Salvando...' : 'Salvar Anotação'}
            </button>
          </div>

          {previewUrl && (
            <div className="relative inline-block bg-slate-900 border border-slate-700 rounded-xl p-2">
              <button
                type="button"
                onClick={limparImagemSelecionada}
                className="absolute -top-2 -right-2 bg-rose-600 hover:bg-rose-500 text-white rounded-full p-1 shadow"
                title="Remover imagem antes de salvar"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              <img
                src={previewUrl}
                alt="Prévia do anexo"
                className="max-h-44 rounded-lg object-contain"
              />
            </div>
          )}
        </form>

        {/* Lista de anotações */}
        {carregando ? (
          <p className="text-xs text-slate-500 text-center py-4">Carregando anotações...</p>
        ) : anotacoes.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-4">
            Nenhuma anotação registrada ainda. Use o campo acima para guardar acontecimentos da sessão.
          </p>
        ) : (
          <div className="space-y-3">
            {anotacoes.map((nota) => (
              <article
                key={nota.id}
                className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    {nota.titulo && (
                      <h4 className="font-bold text-sm text-amber-300">{nota.titulo}</h4>
                    )}
                    <span className="text-[11px] text-slate-500">
                      {new Date(nota.created_at).toLocaleString('pt-BR', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => excluirAnotacao(nota)}
                    className="p-1.5 bg-slate-900 hover:bg-rose-950/70 text-slate-400 hover:text-rose-400 rounded-lg transition"
                    title="Excluir anotação"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-xs sm:text-sm text-slate-200 whitespace-pre-line leading-relaxed">
                  {nota.conteudo}
                </p>

                {nota.imagem_url && (
                  <div className="pt-1">
                    <div
                      onClick={() => setImagemAmpliada(nota.imagem_url)}
                      className="group relative inline-block cursor-pointer rounded-xl overflow-hidden border border-slate-800 hover:border-amber-500/50 transition"
                      title="Clique para ampliar"
                    >
                      <img
                        src={nota.imagem_url}
                        alt={nota.titulo || 'Imagem anexada na anotação'}
                        className="max-h-60 object-contain bg-slate-900"
                      />
                      <span className="absolute bottom-2 right-2 bg-slate-950/85 text-slate-200 text-[11px] px-2 py-1 rounded-lg flex items-center gap-1 opacity-90 group-hover:opacity-100">
                        <Maximize2 className="w-3 h-3 text-amber-400" /> Ampliar
                      </span>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Modal de imagem ampliada */}
      {imagemAmpliada && (
        <div
          onClick={() => setImagemAmpliada(null)}
          className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl max-h-[90vh] bg-slate-900 border border-slate-700 rounded-2xl p-3 flex flex-col items-center"
          >
            <button
              type="button"
              onClick={() => setImagemAmpliada(null)}
              className="self-end mb-2 bg-slate-800 hover:bg-slate-700 text-slate-200 p-1.5 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={imagemAmpliada}
              alt="Imagem ampliada"
              className="max-h-[78vh] object-contain rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  )
}