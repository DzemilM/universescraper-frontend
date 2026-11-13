<script>
  import LegalLayout from './LegalLayout.svelte'
  import { SITE_OWNER, CONTACT_EMAIL } from '../../lib/site'
</script>

<LegalLayout title="Terms of Service">
  <p>These terms apply when you use Universal Scraper. By creating an account or using the app, you agree to them.</p>

  <h2>What Universal Scraper does</h2>
  <p>You give the app a link. It fetches that page and returns it to you as structured data (JSON) or as the full page (HTML).</p>

  <h2>Your account</h2>
  <ul>
    <li>Keep your password private. You're responsible for what happens under your account.</li>
    <li>Your login expires after 30 minutes, and then you need to sign in again.</li>
  </ul>

  <h2>Using it responsibly</h2>
  <p>You're responsible for the links you scrape and for what you do with the results. You agree not to:</p>
  <ul>
    <li>scrape a site in a way that breaks the law or that site's rules</li>
    <li>collect people's personal data without a lawful reason</li>
    <li>copy or republish content you don't have the right to use</li>
    <li>overload a site or try to get around its security or access limits</li>
    <li>use the app to attack, harm, or disrupt anyone</li>
  </ul>

  <h2>Scraped content</h2>
  <p>Content you scrape belongs to its owners. Universal Scraper doesn't own it and doesn't check whether it's accurate or legal to use.</p>

  <h2>No guarantees</h2>
  <p>The app is provided as it is. It may stop working, change, or return wrong or incomplete results, and some sites can't be scraped at all. Don't rely on it for anything critical.</p>

  <h2>Ending your access</h2>
  <p>You can stop using the app at any time. Access can be removed if these terms are broken.</p>

  <h2>Changes to these terms</h2>
  <p>These terms may change as the app grows. The date at the top of this page shows the latest version.</p>

  <h2>Contact</h2>
  <p>Universal Scraper is run by {SITE_OWNER}. Questions about these terms go to <a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>.</p>
</LegalLayout>
