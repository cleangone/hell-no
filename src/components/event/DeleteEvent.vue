<template>
   <DeleteConfirm type="Event" :name="props.event.name" @delete="deleteEvent()" @cancel="$emit(Emit.DONE)"/>
</template>

<script setup>
   import { useEventStore } from '@/stores/eventStore'
   import DeleteConfirm from '@/components/util/DeleteConfirm.vue'
   import { Emit } from '@/utils/constants'
   
   const props = defineProps({ event: Object })
   const emit = defineEmits([Emit.DONE])
   const eventStore = useEventStore()
   
   const deleteEvent = () => {
      eventStore.deleteEvent(props.event.id)
      emit(Emit.DONE)
   }
</script>

<style>
</style>
