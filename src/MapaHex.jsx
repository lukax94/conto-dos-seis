import { useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from './supabaseClient'
import { X, Upload, Plus, Trash2 } from 'lucide-react'

// Protótipo de mapa com grid hexagonal (estilo Roll20), estado local.
// Orientações: 'ponta' (pointy-top) e 'lado' (flat-top).
export default function MapaHex({ aoFechar, fichas = [], somenteLeitura = false, meuPersonagem = null, emCombate = false, fichaCompacta = null, escudoCompleto = null, fichaCompleta = null, feedRolagens = [] }) {
  const [mapas, setMapas] = useState([{ nome: 'Mapa 1', imagem: null, orientacao: 'ponta', tamanho: 40, offsetX: 0, offsetY: 0, tokens: [] }])
  const [mapaAtivo, setMapaAtivo] = useState(0)
  const mapa = mapas[mapaAtivo]
  const imagem = mapa.imagem
  const setImagem = (v) => atualizarMapa({ imagem: v })
  const orientacao = mapa.orientacao
  const tamanho = mapa.tamanho
  const offsetX = mapa.offsetX
  const offsetY = mapa.offsetY
  const setOrientacao = (v) => atualizarMapa({ orientacao: v })
  const setTamanho = (v) => atualizarMapa({ tamanho: v })
  const setOffsetX = (v) => atualizarMapa({ offsetX: v })
  const setOffsetY = (v) => atualizarMapa({ offsetY: v })
  function atualizarMapa(patch) {
    setMapas((prev) => prev.map((m, i) => (i === mapaAtivo ? { ...m, ...patch } : m)))
  }
  const [zoom, setZoom] = useState(1)
  const tokens = mapa.tokens
  const setTokens = (fn) => setMapas((prev) => prev.map((m, i) => (i === mapaAtivo ? { ...m, tokens: typeof fn === 'function' ? fn(m.tokens) : fn } : m)))
  const [arrastando, setArrastando] = useState(null)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [movendoMapa, setMovendoMapa] = useState(null)
  const [criandoMapa, setCriandoMapa] = useState(false)
  const [gavetaAberta, setGavetaAberta] = useState(false)
  const [sincronizado, setSincronizado] = useState(false)
  const [erroSync, setErroSync] = useState('')

  // Fase 2: carrega mapas/tokens do Supabase e escuta realtime.
  // Se as tabelas ainda não existirem, segue local sem quebrar.
  useEffect(() => {
    let ativo = true
    async function carregar() {
      const { data: mapasDb, error } = await supabase.from('mapas_mesa').select('*').order('criado_em')
      if (error) { if (ativo) setErroSync(`Leitura: ${error.message}`); return }
      if (!ativo) return
      const { data: tokensDb } = await supabase.from('tokens_mapa').select('*')
      if (!ativo) return
      if (mapasDb?.length) {
        setMapas(mapasDb.map((m) => ({
          id: m.id, nome: m.nome, imagem: m.imagem_url, orientacao: m.orientacao,
          tamanho: m.tamanho, offsetX: m.offset_x, offsetY: m.offset_y,
          tokens: (tokensDb || []).filter((t) => t.mapa_id === m.id)
            .map((t) => ({ id: t.id, nome: t.nome, fichaId: t.ficha_id, avatar: t.avatar_url, q: t.q, r: t.r })),
        })))
        const idxAtivo = mapasDb.findIndex((m) => m.ativo)
        if (idxAtivo >= 0) setMapaAtivo(idxAtivo)
      }
      setSincronizado(true)
    }
    carregar()
    const canal = supabase.channel('mapa-mesa')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'mapas_mesa' }, carregar)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tokens_mapa' }, carregar)
      .subscribe()
    return () => { ativo = false; supabase.removeChannel(canal) }
  }, [])

  // Salva posição do token ao soltar (jogador: só o dele; mestre: qualquer um)
  async function salvarToken(token) {
    if (!sincronizado || !mapa.id) return
    if (token.id) {
      await supabase.from('tokens_mapa').update({ q: token.q, r: token.r, atualizado_em: new Date().toISOString() }).eq('id', token.id)
    } else {
      const { data } = await supabase.from('tokens_mapa')
        .insert({ mapa_id: mapa.id, ficha_id: token.fichaId || null, nome: token.nome, q: token.q, r: token.r })
        .select().single()
      if (data) setTokens((prev) => prev.map((t) => (t === token ? { ...t, id: data.id } : t)))
    }
  }
  const [nomeNovoMapa, setNomeNovoMapa] = useState('')
  const [imagemNovoMapa, setImagemNovoMapa] = useState(null)
  const areaRef = useRef(null)

  const SQ3 = Math.sqrt(3)
  function centro(q, r) {
    if (orientacao === 'ponta') {
      return { x: offsetX + tamanho * SQ3 * (q + r / 2), y: offsetY + tamanho * 1.5 * r }
    }
    return { x: offsetX + tamanho * 1.5 * q, y: offsetY + tamanho * SQ3 * (r + q / 2) }
  }
  function pixelParaHex(x, y) {
    const px = x - offsetX
    const py = y - offsetY
    let q, r
    if (orientacao === 'ponta') {
      q = ((SQ3 / 3) * px - py / 3) / tamanho
      r = ((2 / 3) * py) / tamanho
    } else {
      q = ((2 / 3) * px) / tamanho
      r = ((-px / 3) + (SQ3 / 3) * py) / tamanho
    }
    // arredondamento axial
    const s = -q - r
    let rq = Math.round(q), rr = Math.round(r), rs = Math.round(s)
    const dq = Math.abs(rq - q), dr = Math.abs(rr - r), ds = Math.abs(rs - s)
    if (dq > dr && dq > ds) rq = -rr - rs
    else if (dr > ds) rr = -rq - rs
    return { q: rq, r: rr }
  }
  function pontosHex(cx, cy) {
    const pts = []
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI / 180) * (60 * i - (orientacao === 'ponta' ? 90 : 0))
      pts.push(`${cx + tamanho * Math.cos(ang)},${cy + tamanho * Math.sin(ang)}`)
    }
    return pts.join(' ')
  }

  const hexes = useMemo(() => {
    const lista = []
    for (let r = -30; r < 60; r++) {
      for (let q = -30; q < 60; q++) {
        const c = centro(q, r)
        if (c.x < -80 || c.y < -80 || c.x > 2500 || c.y > 1700) continue
        lista.push({ q, r, ...c })
      }
    }
    return lista
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orientacao, tamanho, offsetX, offsetY])

  function posicaoMouse(e) {
    const rect = areaRef.current.getBoundingClientRect()
    return { x: (e.clientX - rect.left) / zoom, y: (e.clientY - rect.top) / zoom }
  }
  function aoRodar(e) {
    e.preventDefault()
    setZoom((z) => Math.min(2.5, Math.max(0.3, z * (e.deltaY < 0 ? 1.12 : 0.89))))
  }
  function aoMoverMapa(e) {
    if (movendoMapa) {
      setPan({ x: movendoMapa.panX + (e.clientX - movendoMapa.x), y: movendoMapa.panY + (e.clientY - movendoMapa.y) })
      return
    }
    aoMover(e)
  }
  function aoMover(e) {
    if (arrastando === null) return
    const p = posicaoMouse(e)
    const hex = pixelParaHex(p.x, p.y)
    setTokens((prev) => prev.map((t, i) => (i === arrastando ? { ...t, ...hex } : t)))
  }
  function adicionarToken(nome, fichaId = null) {
    setTokens((prev) => {
      if (fichaId && prev.some((t) => t.fichaId === fichaId)) return prev
      return [...prev, { nome: nome || `Token ${prev.length + 1}`, fichaId, q: 2 + prev.length, r: 2 }]
    })
  }

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col">
      <div className="flex flex-wrap items-center gap-2 p-3 border-b border-slate-700">
        <h2 className="text-amber-300 font-bold mr-2">Mapa da Mesa (protótipo)</h2>
        {mapas.map((m, i) => (
          <button key={i} type="button" onClick={() => setMapaAtivo(i)}
            className={`text-xs font-bold px-2.5 py-1.5 rounded-lg border ${i === mapaAtivo ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-800 text-amber-300 border-slate-700'}`}>
            {m.nome}
          </button>
        ))}
        {!somenteLeitura && mapa.id && (
          <>
            <button type="button" onClick={async () => {
              const nome = window.prompt('Nome do mapa', mapa.nome)
              if (!nome?.trim()) return
              atualizarMapa({ nome: nome.trim() })
              if (sincronizado) await supabase.from('mapas_mesa').update({ nome: nome.trim() }).eq('id', mapa.id)
            }} className="text-xs font-bold px-2.5 py-1.5 rounded-lg bg-slate-800 text-amber-300 border border-slate-700">
              ✏️ Renomear
            </button>
            <button type="button" onClick={async () => {
              if (!window.confirm(`Excluir o mapa "${mapa.nome}" e seus tokens?`)) return
              if (sincronizado) await supabase.from('mapas_mesa').delete().eq('id', mapa.id)
              setMapas((prev) => prev.filter((_, i) => i !== mapaAtivo))
              setMapaAtivo(0)
            }} className="text-xs font-bold px-2.5 py-1.5 rounded-lg bg-rose-900/60 text-rose-200 border border-rose-700">
              Excluir mapa
            </button>
          </>
        )}
        {!somenteLeitura && (
          <button type="button" onClick={() => setCriandoMapa(true)}
            className="text-xs font-bold px-2.5 py-1.5 rounded-lg bg-slate-800 text-amber-300 border border-slate-700">
            + Novo mapa
          </button>
        )}
        {!somenteLeitura && (<label className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-800 text-amber-300 border border-slate-700 cursor-pointer flex items-center gap-1">
          <Upload className="w-3.5 h-3.5" /> Imagem do local
          <input type="file" accept="image/*" className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) setImagem(URL.createObjectURL(f)) }} />
        </label>)}
        {!somenteLeitura && (<>
        <button type="button" onClick={() => setOrientacao(orientacao === 'ponta' ? 'lado' : 'ponta')}
          className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-800 text-amber-300 border border-slate-700">
          Hex: {orientacao === 'ponta' ? 'ponta pra cima' : 'lado pra cima'}
        </button>
        <label className="text-xs text-slate-300">Célula
          <input type="range" min="16" max="90" value={tamanho} onChange={(e) => setTamanho(Number(e.target.value))} className="ml-1 align-middle" />
        </label>
        <label className="text-xs text-slate-300">X
          <input type="range" min="-80" max="80" value={offsetX} onChange={(e) => setOffsetX(Number(e.target.value))} className="ml-1 align-middle" />
        </label>
        <label className="text-xs text-slate-300">Y
          <input type="range" min="-80" max="80" value={offsetY} onChange={(e) => setOffsetY(Number(e.target.value))} className="ml-1 align-middle" />
        </label>
        <label className="text-xs text-slate-300">Zoom
          <input type="range" min="0.4" max="2.5" step="0.1" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="ml-1 align-middle" />
        </label>
        <button type="button" onClick={() => adicionarToken()}
          className="text-xs font-bold px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 flex items-center gap-1">
          <Plus className="w-3.5 h-3.5" /> Token
        </button>
        </>)}
        {!somenteLeitura && fichas.slice(0, 6).map((f) => (
          <button key={f.id} type="button" onClick={() => adicionarToken(f.nome, f.id)}
            className="text-xs px-2 py-1.5 rounded-lg bg-slate-800 text-slate-200 border border-slate-700">
            + {f.nome}
          </button>
        ))}
        {meuPersonagem && (
          <label className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-800 text-amber-300 border border-slate-700 cursor-pointer">
            Avatar de {meuPersonagem.nome}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => {
              const f = e.target.files?.[0]
              if (!f) return
              const url = URL.createObjectURL(f)
              setTokens((prev) => {
                const existe = prev.some((t) => t.fichaId === meuPersonagem.id)
                if (existe) return prev.map((t) => (t.fichaId === meuPersonagem.id ? { ...t, avatar: url } : t))
                return [...prev, { nome: meuPersonagem.nome, fichaId: meuPersonagem.id, avatar: url, q: 2, r: 2 }]
              })
            }} />
          </label>
        )}
        {!somenteLeitura && tokens.length > 0 && (
          <button type="button" onClick={() => { if (window.confirm('Limpar todos os tokens deste mapa?')) setTokens([]) }}
            className="text-xs font-bold px-3 py-1.5 rounded-lg bg-rose-900/60 text-rose-200 border border-rose-700">
            Limpar tokens
          </button>
        )}
        {!somenteLeitura && tokens.length > 0 && (
          <button type="button" onClick={() => setTokens((prev) => prev.filter((t) => {
            const ficha = fichas.find((f) => f.id === t.fichaId)
            return ficha?.tipo === 'JOGADOR'
          }))}
            className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-800 text-rose-300 border border-rose-800">
            Limpar só criaturas
          </button>
        )}
        {somenteLeitura && meuPersonagem && !tokens.some((t) => t.fichaId === meuPersonagem.id) && (
          <button type="button" onClick={() => adicionarToken(meuPersonagem.nome, meuPersonagem.id)}
            className="text-xs font-bold px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950">
            Posicionar {meuPersonagem.nome} no mapa
          </button>
        )}
        <button type="button" onClick={aoFechar} className="ml-auto p-1.5 text-slate-300 hover:text-white" title="Fechar mapa">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-hidden cursor-grab active:cursor-grabbing touch-none"
        onWheel={aoRodar}
        onPointerMove={aoMoverMapa}
        onPointerUp={() => { if (arrastando !== null && tokens[arrastando]) salvarToken(tokens[arrastando]); setArrastando(null); setMovendoMapa(null) }}
        onPointerLeave={() => { setArrastando(null); setMovendoMapa(null) }}
        onPointerDown={(e) => { if (e.target === e.currentTarget || e.target.tagName === 'svg' || e.target.tagName === 'polygon' || e.target.tagName === 'IMG') setMovendoMapa({ x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y }) }}>
        <div ref={areaRef} className="relative origin-top-left" style={{ width: 2400, height: 1600, transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}>
          {imagem
            ? <img src={imagem} alt="Mapa" className="absolute inset-0 w-full h-full object-contain pointer-events-none" draggable={false} />
            : <div className="absolute inset-0 flex items-center justify-center text-slate-400 text-sm">Carregue a imagem do local para encaixar o grid</div>}
          <svg className="absolute inset-0" width="2400" height="1600">
            {hexes.map((h) => (
              <polygon key={`${h.q},${h.r}`} points={pontosHex(h.x, h.y)} fill="none" stroke="rgba(251,191,36,0.45)" strokeWidth="1" />
            ))}
          </svg>
          {tokens.map((t, i) => {
            const c = centro(t.q, t.r)
            const raio = Math.max(14, tamanho * 0.72)
            return (
              <div key={i}
                onPointerDown={(e) => { if (somenteLeitura && t.fichaId !== meuPersonagem?.id) return; e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); setArrastando(i) }}
                onDoubleClick={() => { if (!somenteLeitura) setTokens((prev) => prev.filter((_, j) => j !== i)) }}
                title={`${t.nome} — arraste para mover, clique duplo remove`}
                className="absolute flex items-center justify-center rounded-full touch-none bg-amber-500/90 border-2 border-amber-300 text-slate-950 font-black cursor-grab select-none shadow-lg"
                style={{ left: c.x - raio, top: c.y - raio, width: raio * 2, height: raio * 2, fontSize: raio * 0.8 }}>
                {t.avatar
                  ? <img src={t.avatar} alt={t.nome} className="w-full h-full object-cover rounded-full pointer-events-none" draggable={false} />
                  : (t.nome || '?').slice(0, 2).toUpperCase()}
              </div>
            )
          })}
        </div>
      </div>
      {emCombate && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-10 bg-orange-500/20 border border-orange-400 text-orange-200 rounded-xl px-4 py-2 text-sm font-bold">
          ⚔️ Modo de combate ativo
        </div>
      )}
      <button type="button" onClick={() => setGavetaAberta(!gavetaAberta)}
        className={'absolute top-1/2 -translate-y-1/2 right-0 z-20 bg-amber-500 text-slate-950 font-black rounded-l-xl px-2 py-4 text-xs [writing-mode:vertical-rl] ' + (gavetaAberta ? 'hidden' : '')}>
        {somenteLeitura ? 'Minha ficha' : 'Escudo do Mestre'}
      </button>
      {gavetaAberta && (
        <div className="absolute top-0 right-0 bottom-0 z-10 w-[min(640px,95vw)] bg-slate-900/97 border-l border-slate-700 p-4 overflow-auto shadow-2xl">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-amber-300 font-bold">{somenteLeitura ? 'Minha ficha' : 'Escudo do Mestre'}</h3>
            <button type="button" onClick={() => setGavetaAberta(false)} className="text-slate-300 hover:text-white"><X className="w-5 h-5" /></button>
          </div>
          {somenteLeitura && fichaCompleta}
          {feedRolagens.length > 0 && (
            <div className="mt-4 border-t border-slate-800 pt-3">
              <h4 className="text-amber-300 font-bold text-sm mb-2">🎲 Rolagens da Mesa</h4>
              <div className="space-y-1.5 text-xs">
                {feedRolagens.map((r) => (
                  <p key={r.id} className="bg-slate-800/70 rounded-lg px-2.5 py-1.5 text-slate-200">
                    <strong>{r.personagem_nome}</strong> — {r.tipo_teste}: dado {r.dado_rolado}
                    {r.resultado ? <span className="text-amber-300 font-bold"> • {r.resultado}</span> : null}
                  </p>
                ))}
              </div>
            </div>
          )}
          {false && somenteLeitura && fichaCompacta && (
            <div className="text-sm text-slate-200 space-y-1">
              <p className="font-bold text-amber-300 text-lg">{fichaCompacta.nome}</p>
              <p className="text-slate-400">{fichaCompacta.classe || ''} {fichaCompacta.nivel ? `• Nível ${fichaCompacta.nivel}` : ''}</p>
              {Object.entries(fichaCompacta.atributos || {}).map(([k, v]) => (
                <p key={k} className="flex justify-between border-b border-slate-800 py-1"><span className="capitalize">{k}</span><strong>{typeof v === 'object' ? (v?.valor ?? v?.atual ?? JSON.stringify(v)) : v}</strong></p>
              ))}
            </div>
          )}
          {!somenteLeitura && escudoCompleto}
          {false && !somenteLeitura && (
            <div className="text-sm text-slate-200 space-y-1">
              {emCombate && <p className="text-orange-300 font-bold">⚔️ Combate ativo</p>}
              {fichas.map((f) => (
                <p key={f.id} className="flex justify-between gap-2 py-1.5 border-b border-slate-800">
                  <span className="truncate">{f.nome}</span><span className="text-slate-400 shrink-0">{f.tipo}</span>
                </p>
              ))}
            </div>
          )}
        </div>
      )}
      {false && fichaCompacta && (
        <div className="absolute bottom-12 left-3 z-10 bg-slate-900/90 border border-slate-700 rounded-2xl p-3 text-xs text-slate-200 w-52 backdrop-blur">
          <p className="font-bold text-amber-300 text-sm">{fichaCompacta.nome}</p>
          <p className="text-slate-400">{fichaCompacta.classe || ''} {fichaCompacta.nivel ? `• Nível ${fichaCompacta.nivel}` : ''}</p>
          {Object.entries(fichaCompacta.atributos || {}).slice(0, 6).map(([k, v]) => (
            <p key={k} className="flex justify-between"><span className="capitalize">{k}</span><strong>{typeof v === 'object' ? (v?.valor ?? v?.atual ?? '') : v}</strong></p>
          ))}
        </div>
      )}
      {criandoMapa && (
        <div className="absolute inset-0 z-20 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 w-full max-w-sm space-y-3">
            <h3 className="text-amber-300 font-bold">Novo mapa</h3>
            <input value={nomeNovoMapa} onChange={(e) => setNomeNovoMapa(e.target.value)} placeholder="Nome do local (ex.: Taverna, Masmorra nível 1)"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100" autoFocus />
            <label className="block text-xs text-slate-300">
              Imagem do local
              <input type="file" accept="image/*" className="mt-1 w-full text-xs"
                onChange={(e) => setImagemNovoMapa(e.target.files?.[0] || null)} />
            </label>
            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setCriandoMapa(false)} className="text-xs font-bold px-3 py-2 rounded-lg bg-slate-800 text-slate-300">Cancelar</button>
              <button type="button" onClick={async () => {
                const nome = nomeNovoMapa.trim() || `Mapa ${mapas.length + 1}`
                let novo = { nome, imagem: null, orientacao: 'ponta', tamanho: 40, offsetX: 0, offsetY: 0, tokens: [] }
                if (sincronizado) {
                  let imagemUrl = null
                  if (imagemNovoMapa) {
                    const caminho = `${Date.now()}-${imagemNovoMapa.name}`
                    const { error: erroUpload } = await supabase.storage.from('mapas').upload(caminho, imagemNovoMapa)
                    if (erroUpload) setErroSync(`Upload: ${erroUpload.message}`)
                    else imagemUrl = supabase.storage.from('mapas').getPublicUrl(caminho).data.publicUrl
                  }
                  const { data, error } = await supabase.from('mapas_mesa').insert({ nome, imagem_url: imagemUrl }).select().single()
                  if (error) setErroSync(`Criar mapa: ${error.message}`)
                  if (data) novo = { ...novo, id: data.id, imagem: data.imagem_url }
                }
                setMapas((prev) => [...prev, novo])
                setMapaAtivo(mapas.length); setNomeNovoMapa(''); setImagemNovoMapa(null); setCriandoMapa(false)
              }} className="text-xs font-bold px-3 py-2 rounded-lg bg-amber-500 text-slate-950">Criar mapa</button>
            </div>
          </div>
        </div>
      )}
      {false && !somenteLeitura && (
        <div className="absolute bottom-12 right-3 z-10 bg-slate-900/90 border border-slate-700 rounded-2xl p-3 text-xs text-slate-200 w-56 backdrop-blur max-h-64 overflow-auto">
          <p className="font-bold text-amber-300 text-sm mb-1">🛡️ Escudo compacto</p>
          {fichas.slice(0, 10).map((f) => (
            <p key={f.id} className="flex justify-between gap-2 py-0.5 border-b border-slate-800">
              <span className="truncate">{f.nome}</span>
              <span className="text-slate-400 shrink-0">{f.tipo}</span>
            </p>
          ))}
          {emCombate && <p className="text-orange-300 font-bold mt-2">⚔️ Combate ativo</p>}
        </div>
      )}
      <p className="text-[11px] text-slate-400 p-2 border-t border-slate-800">
        {erroSync ? `Erro de sincronização: ${erroSync} ` : sincronizado ? 'Sincronizado com a mesa. ' : 'Modo local (rode supabase/mapa.sql para sincronizar). '}Ajuste célula/X/Y até o grid casar com a imagem, arraste os tokens (encaixam no hexágono), clique duplo num token remove. Sincronização entre jogadores entra na próxima fase.
      </p>
    </div>
  )
}
