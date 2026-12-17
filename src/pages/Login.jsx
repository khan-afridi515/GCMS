import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { loginUser } from '../features/auth/authSlice'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error } = useSelector((state) => state.auth)

  const handleSignIn = async (event) => {
    event.preventDefault()

    try {
      await dispatch(loginUser({ email, password })).unwrap()
      navigate('/')
    } catch {
      // The rejected thunk updates auth.error, which is displayed below.
    }
  }

  return (
    <main className="grid min-h-screen grid-cols-[1fr_0.96fr] bg-[#f7f5f0] font-sans text-[#101010] max-[640px]:grid-cols-1 max-[640px]:grid-rows-[minmax(210px,38vh)_1fr]">
      <section
        className="bg-[#096142] px-[9%] py-[27px] text-white max-[640px]:px-[8%] max-[640px]:py-[25px]"
        aria-label="GCMS introduction"
      >
        <p className="m-0 text-sm font-semibold">GCMS Ghallanai</p>
        <div className="mt-[45px] max-[640px]:mt-[34px]">
          <h1 className="mb-[10px] mt-0 text-4xl font-semibold leading-[1.15]">Admin portal</h1>
          <p className="m-0 max-w-[410px] text-md leading-[1.5]">
            Manage shinstar, faculty, departments, programs, sports, facilities,
            gallery and more.
          </p>
        </div>
      </section>

      <section
        className="flex items-center justify-center p-6 max-[640px]:items-start max-[640px]:px-5 max-[640px]:py-7"
        aria-label="Sign in"
      >
        <form
          className="flex w-full max-w-[354px] flex-col rounded-[9px] border border-[#eeece7] bg-white p-5 shadow-[0_1px_2px_rgb(0_0_0/3%)]"
          onSubmit={handleSignIn}
        >
          <h2 className="mb-[15px] mt-0 text-2xl font-semibold leading-[1.2]">Sign in</h2>
          {error && <p className="mb-3 text-sm text-red-700" role="alert">{error}</p>}
          <label className="mb-[5px] text-sm" htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mb-[10px] h-[42px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-[9px] py-[7px] font-sans text-sm text-[#101010] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
          />
          <label className="mb-[5px] text-sm" htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mb-[10px] h-[42px] w-full rounded-[6px] border border-[#dedbd4] bg-white px-[9px] py-[7px] font-sans text-sm text-[#101010] focus:border-[#096142] focus:outline-2 focus:outline-[#096142]/20"
          />
          <button
            className="mb-3 self-start cursor-pointer border-0 bg-transparent p-0 text-[13px] text-[#087b9a] underline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#087b9a]"
            type="button"
          >
            Forgot password?
          </button>
          <button
            className="min-h-[42px] cursor-pointer rounded-[5px] border-0 bg-[#096142] text-sm font-semibold text-white hover:bg-[#074e36] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#087b9a] disabled:cursor-not-allowed disabled:opacity-70"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  )
}

export default Login
