<template>
   <v-card v-if="edit==Edit.EVENT" title="Edit Event" class="edit-group-dialog">
      <template v-slot:append>
         <IconButton icon="mdi-close" @click="$emit(Emit.DONE)" class="admin-link"/>
      </template>
      <div class="mt-n5">
         <TextButton text="Edit Images" @click="edit=Edit.IMAGE" class="ml-3"/>
      </div>
      <EditEvent :event="event" @done="$emit(Emit.DONE)"/>
   </v-card>
   <EditEventImages v-else-if="edit==Edit.IMAGE" :eventId="event.id" @done="edit=Edit.EVENT"/>
</template>

<script setup>
   import { computed, ref } from 'vue'
   import { useEventStore } from '@/stores/eventStore'
   import EditEvent       from './EditEvent.vue'
   import EditEventImages from './EditEventImages.vue'
   import IconButton      from '@/components/util/IconButton.vue'
   import TextButton      from '@/components/util/TextButton.vue'
   import { Emit } from '@/utils/constants'
   
   const Edit = { EVENT: "event", IMAGE: "image" }

   const props = defineProps({ eventId: String, showImages: Boolean })
   const emit  = defineEmits([ Emit.DONE ])

   const eventStore = useEventStore()
   const edit       = ref(props.showImages ? Edit.IMAGE : Edit.EVENT)
   
   const event = computed(() => eventStore.getEvent(props.eventId))
</script>

<style>
</style>
