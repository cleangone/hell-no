<template>
   <v-menu v-model="dateMenuDisplayed" :close-on-content-click="false">
      <template v-slot:activator="{ props }">
         <v-chip v-bind="props" prepend-icon="mdi-calendar" class="text-body-1 hand mx-3 pt-6 pb-5"
            height="auto" color="grey-lighten-4" variant="flat" rounded="sm">
            <template #prepend><span class="text-grey-darken-2 mx-1">{{ label }}:</span></template>
            {{ dateContainer.date.toLocaleDateString() }}
         </v-chip>
      </template>
      <v-date-picker v-model="dateContainer.date" @update:model-value="dateMenuDisplayed=false" />
   </v-menu>
</template>

<script setup>
   import { ref } from 'vue'
   import { Emit } from '@/utils/constants'
   
   const props = defineProps({ dateContainer: Object, label: String })
   const emit = defineEmits([Emit.DONE])
   
   const dateMenuDisplayed = ref(false)
</script>

<style>
</style>
