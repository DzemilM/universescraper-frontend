<script>
  import LegalLayout from './LegalLayout.svelte'
  import { SITE_OWNER, CONTACT_EMAIL } from '../../lib/site'
</script>

<LegalLayout title="Privacy Policy">
  <p>This page explains what Universal Scraper saves about you, where it's kept, and why.</p>

  <h2>Who runs Universal Scraper</h2>
  <p>Universal Scraper is run by {SITE_OWNER}. For any question about your data, email <a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>.</p>

  <h2>What's saved on our server</h2>
  <ul>
    <li><strong>Your username</strong>, which you sign in with.</li>
    <li><strong>Your email address</strong>, used to verify your account.</li>
    <li><strong>A scrambled version of your password.</strong> It's hashed, so your real password isn't stored.</li>
    <li><strong>If you sign in with Google:</strong> the email address Google shares with us and an ID for your Google account. No password is stored for these accounts.</li>
  </ul>

  <h2>What's saved in your browser</h2>
  <p>These stay in your browser's storage. Logging out removes your login, and you can clear the rest in your browser's settings.</p>
  <ul>
    <li><strong>Your login</strong> (a token that expires after 30 minutes).</li>
    <li><strong>Your username</strong>, only if you tick "Remember me".</li>
    <li><strong>Your last 5 scraped links.</strong> The Clear button removes them.</li>
    <li><strong>Your light or dark theme choice.</strong></li>
  </ul>

  <h2>The links you scrape</h2>
  <p>When you press Scrape, the link goes to our server, and our server visits that site for you. The app doesn't save links or results to your account. Server logs may record links for a while, because that's how the server keeps track of requests.</p>

  <h2>Other companies and sites</h2>
  <ul>
    <li><strong>Sites you scrape</strong> see a visit from our server.</li>
    <li><strong>The HTML preview</strong> can load images and styles directly from the scraped site, so that site may see your IP address.</li>
    <li><strong>Google Fonts</strong> supplies this app's fonts, so Google may see your IP address.</li>
    <li><strong>Google sign-in</strong> loads on the sign-in and sign-up pages, so Google sees that visit, and handles your login if you choose it.</li>
  </ul>
  <p>Your data isn't sold, and the app doesn't use advertising or analytics trackers.</p>

  <h2>How long it's kept</h2>
  <p>Your email and scrambled password are kept until your account is deleted.</p>

  <h2>Deleting your account</h2>
  <p>To delete your account and the data saved with it, email <a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a> from the address you signed up with.</p>

  <h2>Changes to this policy</h2>
  <p>This policy may change as the app grows. The date at the top of this page shows the latest version.</p>
</LegalLayout>
