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

export function mountAuth(root: HTMLElement): void {
  const state: AuthState = { mode: 'signIn', email: '', password: '', error: null, submitting: false }

  function render() {
    root.innerHTML = `
      <div class="onboarding">
        <h1>${state.mode === 'signIn' ? 'Sign in' : 'Create your account'}</h1>
        <form data-role="auth-form" novalidate>
          <label class="field">
            <span>Email</span>
            <input type="email" name="email" required value="${escapeAttr(state.email)}" />
          </label>
          <label class="field">
            <span>Password</span>
            <input type="password" name="password" required minlength="6" value="${escapeAttr(state.password)}" />
          </label>
          ${state.error ? `<p class="hint error">${escapeHtml(state.error)}</p>` : ''}
          <div class="nav">
            <button type="button" data-role="toggle-mode">
              ${state.mode === 'signIn' ? 'Need an account?' : 'Have an account? Sign in'}
            </button>
            <button type="submit" data-role="submit" ${state.submitting ? 'disabled' : ''}>
              ${state.submitting ? 'Please wait…' : state.mode === 'signIn' ? 'Sign in' : 'Sign up'}
            </button>
          </div>
        </form>
      </div>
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
