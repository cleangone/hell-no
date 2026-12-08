<template>
   <v-card title="Add Event" class="edit-dialog">
      <v-form v-model="dataValid">
         <div>
            <v-text-field v-model="name" label="Name" :rules="requiredRule" class="ma-3"/>
            <v-text-field v-model="desc" label="Description" class="ma-3"/>
            <DatePicker :dateContainer="dateContainer" label="Event Date" class="ma-3"/>
         </div>
      </v-form>
      <v-card-actions class="justify-end">
         <v-btn color="primary" @click="save()" :disabled="!dataValid">save</v-btn>
         <v-btn color="primary" @click="$emit(Emit.DONE)">Cancel</v-btn>
      </v-card-actions>
   </v-card>
</template>

<script setup>
   import { ref } from 'vue'
   import { useEventStore } from '@/stores/eventStore'
   import DatePicker        from '@/components/util/DatePicker.vue'
   import { requiredRule } from '@/utils/utils'
   import { Emit, State } from '@/utils/constants'
   
   const props = defineProps([ 'userId' ])
   const emit = defineEmits([Emit.DONE])

   const eventStore = useEventStore()
   const name = ref('')
   const desc = ref('')
   const dateContainer = ref({ date: new Date() })
   const dataValid = ref(true)
   
   const save = () => {
      eventStore.addEvent({ name: name.value, state: State.PRIVATE, 
         userId: props.userId, eventDate: dateContainer.value.date, desc: desc.value })
      emit(Emit.DONE)
   }
</script>

<style>
</style>
