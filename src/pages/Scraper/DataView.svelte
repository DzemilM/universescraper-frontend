<script>
  import DataView from './DataView.svelte'

  // Shows any scraped value: plain text, a block of named values, or a list.
  // For values inside values it uses itself again, so any depth works.
  let { value } = $props()

  let isList = $derived(Array.isArray(value))
  let isBlock = $derived(value !== null && typeof value === "object" && !isList)
  // "@context" is only a schema.org label, not useful to read, so it's hidden.
  let entries = $derived(isBlock ? Object.entries(value).filter(([key]) => key !== "@context") : [])

  // Turns "in_stock" / "countryOfOrigin" / "@type" into "In stock" / "Country of origin" / "Type".
  function prettyKey(key){
    const words = key.replace(/^@/, "").replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
    return words.charAt(0).toUpperCase() + words.slice(1);
  }

  function isNested(item){
    return item !== null && typeof item === "object";
  }

  function isLong(item){
    return String(item).length > 120;
  }

  function isLink(item){
    return typeof item === "string" && /^https?:\/\/\S+$/.test(item);
  }
</script>

{#if isList && value.length === 1}
  <!-- A one-item list is shown as just that item -->
  <DataView value={value[0]} />
{:else if isList && value.length > 0}
  <ol class="data-list">
    {#each value as item, i}
      <li>
        <span class="data-list__index">{i + 1}</span>
        <div class="data-list__body"><DataView value={item} /></div>
      </li>
    {/each}
  </ol>
{:else if isBlock && entries.length > 0}
  <dl class="preview data-block">
    {#each entries as [key, item]}
      <div class="preview__row" class:preview__row--nested={isNested(item)} class:preview__row--long={!isNested(item) && isLong(item)}>
        <dt>{prettyKey(key)}</dt>
        <dd><DataView value={item} /></dd>
      </div>
    {/each}
  </dl>
{:else if value === null || value === undefined || value === "" || isList || isBlock}
  <span class="data-empty">—</span>
{:else if isLink(value)}
  <a class="data-link" href={value} target="_blank" rel="noreferrer noopener">{value}</a>
{:else}
  {String(value)}
{/if}
