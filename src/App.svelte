<script>
  import Landing from './pages/Landing/Landing.svelte'
  import SignIn from './pages/SignIn/SignIn.svelte'
  import SignUp from './pages/SignUp/SignUp.svelte'
  import Scraper from './pages/Scraper/Scraper.svelte'
  import NotFound from './pages/NotFound/NotFound.svelte'
  import VerifyEmail from './pages/Account/VerifyEmail.svelte'
  import ForgotPassword from './pages/Account/ForgotPassword.svelte'
  import ResetPassword from './pages/Account/ResetPassword.svelte'
  import Terms from './pages/Legal/Terms.svelte'
  import Privacy from './pages/Legal/Privacy.svelte'

  const page = window.location.pathname
</script>

{#if page === '/signup'}
  <SignUp />
{:else if page === '/scraper'}
  <Scraper />
{:else if page === '/terms'}
  <Terms />
{:else if page === '/privacy'}
  <Privacy />
{:else if page === '/verify-email'}
  <VerifyEmail />
{:else if page === '/forgot-password'}
  <ForgotPassword />
{:else if page === '/reset-password'}
  <ResetPassword />
{:else if page === '/login'}
  <SignIn />
{:else if page === '/'}
  <Landing />
{:else}
  <NotFound />
{/if}
