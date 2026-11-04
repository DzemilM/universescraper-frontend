<script>
  import SignIn from './pages/SignIn/SignIn.svelte'
  import SignUp from './pages/SignUp/SignUp.svelte'
  import Scraper from './pages/Scraper/Scraper.svelte'
  import NotFound from './pages/NotFound/NotFound.svelte'

  const page = window.location.pathname
</script>

{#if page === '/signup'}
  <SignUp />
{:else if page === '/scraper'}
  <Scraper />
{:else if page === '/'}
  <SignIn />
{:else}
  <NotFound />
{/if}
