import { useState } from 'react'
import { supabase } from './supabaseClient'
import { Dices, LogIn, UserPlus } from 'lucide-react'

export default function TelaLogin() {
  const [modoCadastro, setModoCadastro] = useState(false)
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setErro('')
    setCarregando(true)

    if (modoCadastro) {
      const { error } = await supabase.auth.signUp({
        email,
        password: senha,
        options: { data: { nome: nome.trim() || 'Aventureiro' } },
      })
      if (error) setErro(error.message)
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
      if (error) setErro('E-mail ou senha inválidos.')
    }

    setCarregando(false)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4"
      >
        <div className="text-center space-y-1">
          <Dices className="w-10 h-10 text-amber-400 mx-auto" />
          <h1 className="text-2xl font-bold text-amber-400">Conto dos Seis</h1>
          <p className="text-xs text-slate-400">
            {modoCadastro ? 'Criar conta de Jogador' : 'Entre para acessar a mesa'}
          </p>
        </div>

        {erro && (
          <div className="text-xs bg-rose-950/70 border border-rose-800 text-rose-300 p-2.5 rounded-lg">
            {erro}
          </div>
        )}

        {modoCadastro && (
          <div>
            <label className="text-xs text-slate-400 block mb-1">Seu Nome</label>
            <input
              type="text"
              required
              placeholder="Ex: Lucas"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-amber-400 focus:outline-none"
            />
          </div>
        )}

        <div>
          <label className="text-xs text-slate-400 block mb-1">E-mail</label>
          <input
            type="email"
            required
            placeholder="seu@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-amber-400 focus:outline-none"
          />
        </div>

        <div>
          <label className="text-xs text-slate-400 block mb-1">Senha</label>
          <input
            type="password"
            required
            minLength={6}
            placeholder="Mínimo 6 caracteres"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-amber-400 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={carregando}
          className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {modoCadastro ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
          {carregando ? 'Aguarde...' : modoCadastro ? 'Criar Conta' : 'Entrar'}
        </button>

        <button
          type="button"
          onClick={() => {
            setModoCadastro(!modoCadastro)
            setErro('')
          }}
          className="w-full text-xs text-slate-400 hover:text-amber-400 pt-1"
        >
          {modoCadastro ? 'Já tem conta? Fazer login' : 'Não tem conta? Criar conta de Jogador'}
        </button>
      </form>
    </div>
  )
}