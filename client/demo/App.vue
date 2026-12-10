<template>
  <header class="border-b border-slate-800 bg-slate-950 text-white">
    <nav aria-label="Demo" class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-5 gap-y-3 px-4 py-4 sm:px-6 lg:px-8">
      <div class="flex flex-wrap items-center gap-3">
        <RouterLink :to="{ name: 'home' }" class="text-xl font-semibold tracking-tight hover:text-sky-200">
          SkyTracker
        </RouterLink>
        <span class="rounded-full bg-sky-400/15 px-2.5 py-1 text-xs font-medium text-sky-200">Portfolio demo</span>
      </div>
      <RouterLink
        :to="sampleRoute"
        class="rounded-xl bg-white/10 px-3 py-2 text-sm font-medium text-white hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
      >
        Try Toronto → Vancouver
      </RouterLink>
    </nav>
  </header>
  <main>
    <RouterView />
  </main>
</template>

<script setup>
const sampleRoute = {
  name: 'flights',
  query: { from: 'Toronto (YYZ)', to: 'Vancouver (YVR)' },
}
</script>
