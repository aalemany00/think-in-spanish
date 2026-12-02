import { signIn, signUp } from '../auth.ts'

interface AuthState {
  mode: 'signIn' | 'signUp'
  email: string
  password: string
  error: string | null
  submitting: boolean
}

function friendlyError(err: unknown): string {
  const code = (err as { code?: string } | undefined)?.code ?? ''
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with that email already exists — try signing in instead.'
    case 'auth/invalid-email':
      return "That email address doesn't look right."
    case 'auth/weak-password':
      return 'Password needs to be at least 6 characters.'
    case 'auth/user-not-found':
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
      return 'Email or password is incorrect.'
    default:
      return (err as Error | undefined)?.message ?? 'Something went wrong — try again.'
  }
}

function escapeAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
}

function escapeHtml(value: string): string {
  return escapeAttr(value).replace(/</g, '&lt;')
}

/**
 * No dialect is known yet at sign-in, so there's no real per-user theme to
 * show — this heroImage is just the default :root accent's own imagery
 * (Puerto Rico), the same default color already applied before any profile
 * exists, not a guess at who's signing in.
 */
export function mountAuth(root: HTMLElement, heroImageUrl: string): void {
  const state: AuthState = { mode: 'signIn', email: '', password: '', error: null, submitting: false }

  function render() {
    root.innerHTML = `
      <section class="auth-preview">
        <div class="auth-art" style="background-image:url('${heroImageUrl}')">
          <div class="brand"><span class="flower-logo" aria-hidden="true">✿</span><span>Think in<br><em>Spanish</em></span></div>
          <div>
            <div class="eyebrow">A language to live in</div>
            <h1>No tienes que empezar de cero.</h1>
            <p>Reconnect with the language, one conversation at a time.</p>
          </div>
        </div>
        <div class="auth-side">
          <form class="auth-form" data-role="auth-form" novalidate>
            <div class="small-label">Bienvenido a tu estudio · welcome to your studio</div>
            <h1>${state.mode === 'signIn' ? 'Qué bueno verte.' : 'Create your account.'}</h1>
            <p class="quiet">A little closer to thinking in Spanish.</p>
            <label class="field">
              <span>Email address</span>
              <input type="email" name="email" required value="${escapeAttr(state.email)}" />
            </label>
            <label class="field">
              <span>Password</span>
              <input type="password" name="password" required minlength="6" value="${escapeAttr(state.password)}" />
            </label>
            ${state.error ? `<p class="hint error">${escapeHtml(state.error)}</p>` : ''}
            <button type="submit" class="primary" data-role="submit" ${state.submitting ? 'disabled' : ''}>
              ${state.submitting ? 'Please wait…' : state.mode === 'signIn' ? 'Continue →' : 'Sign up →'}
            </button>
            <p class="quiet" style="text-align:center;">
              ${state.mode === 'signIn' ? 'New here?' : 'Already have an account?'}
              <button type="button" class="secondary" data-role="toggle-mode" style="border:0; background:none; font-weight:800; color:var(--secondary); padding:0;">
                ${state.mode === 'signIn' ? 'Create an account' : 'Sign in'}
              </button>
            </p>
          </form>
        </div>
      </section>
    `

    root.querySelector('[data-role="toggle-mode"]')?.addEventListener('click', () => {
      state.mode = state.mode === 'signIn' ? 'signUp' : 'signIn'
      state.error = null
      render()
    })

    const form = root.querySelector<HTMLFormElement>('[data-role="auth-form"]')
    form?.addEventListener('submit', (event) => {
      event.preventDefault()
      state.email = (form.elements.namedItem('email') as HTMLInputElement).value.trim()
      state.password = (form.elements.namedItem('password') as HTMLInputElement).value
      state.submitting = true
      state.error = null
      render()

      const action = state.mode === 'signUp' ? signUp(state.email, state.password) : signIn(state.email, state.password)
      action.catch((err: unknown) => {
        state.submitting = false
        state.error = friendlyError(err)
        render()
      })
      // On success, the app's onAuthStateChanged listener (main.ts) takes
      // over and re-renders — this component doesn't need an onSuccess
      // callback of its own.
    })
  }

  render()
}
