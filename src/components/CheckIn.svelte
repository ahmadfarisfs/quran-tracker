<script>
  import { onMount } from 'svelte';
  import { S } from '../lib/store.js';
  import { checkInSummary, toggleCheckIn } from '../lib/checkIn.js';
  import Icon from './Icon.svelte';

  let now = new Date();
  $: summary = checkInSummary($S, now);

  // An installed app can stay open past midnight, so keep "today" current.
  onMount(() => {
    const refresh = () => now = new Date();
    const timer = setInterval(refresh, 60000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  });

  function toggle() {
    now = new Date();
    S.update(state => toggleCheckIn(state, now));
  }
</script>

<section class="card check-in-card" aria-labelledby="check-in-heading">
  <div class="section-heading-row">
    <div>
      <h2 class="card-title" id="check-in-heading"><Icon name="calendar" size={16}/> Daily check-in</h2>
      <p class="section-subtitle" aria-live="polite">
        {#if summary.fromReading}
          Counted from today's reading update.
        {:else if summary.doneToday}
          Recited today. Alhamdulillah!
        {:else}
          Have you recited Quran today?
        {/if}
      </p>
    </div>
    <div class="check-in-streak"><strong>{summary.streak}</strong><span>day streak</span></div>
  </div>
  <ol class="check-in-week" aria-label="Last 7 days">
    {#each summary.week as day (day.key)}
      <li class:done={day.done} class:today={day.isToday}>
        <span aria-hidden="true">{day.letter}</span>
        <span class="check-in-dot" aria-hidden="true">{#if day.done}<Icon name="check" size={16} strokeWidth={2.6}/>{/if}</span>
        <span class="sr-only">{day.isToday ? 'Today' : day.name}: {day.done ? 'recited' : 'not recorded'}</span>
      </li>
    {/each}
  </ol>
  {#if !summary.fromReading}
    {#if summary.doneToday}
      <button type="button" class="btn-secondary check-in-button" on:click={toggle}>Undo check-in</button>
    {:else}
      <button type="button" class="btn-primary icon-button check-in-button" on:click={toggle}><Icon name="check" size={18}/> I recited today</button>
    {/if}
  {/if}
</section>
