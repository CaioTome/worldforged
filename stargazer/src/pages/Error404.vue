<template>
  <div
    class="fullscreen text-center q-pa-md flex flex-center"
    style="background: var(--sf-dark-bg); color: var(--sf-text-color)"
  >
    <div>
      <div style="font-size: 30vh">
        404
      </div>

      <div class="text-h2" style="opacity:.4">
        {{ $t('common.nothingHere') }}
      </div>

      <q-btn
        class="q-mt-xl"
        color="primary"
        unelevated
        to="/"
        :label="$t('common.goHome')"
        no-caps
      />
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'Error404'
})
</script>
