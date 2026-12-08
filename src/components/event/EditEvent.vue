<template>
   <v-form v-model="dataValid" class="mt-3">
      <v-row class="mx-3">
         <v-col cols="4"><v-text-field v-model="name" label="Name" :rules="requiredRule"/></v-col> 
         <v-col><v-text-field v-model="desc" label="Description"/></v-col>
      </v-row>
      <v-row class="mt-n3 mx-3">
         <v-col cols="4"><v-select v-model="eventState" label="State" :items="EventStates"/></v-col> 
         <v-col>
            <DatePicker :dateContainer="dateContainer" label="Event Date" class="ml-n1"/>
         </v-col> 
      </v-row>
   </v-form>
   <v-card-actions class="justify-end">
      <v-btn color="primary" @click="save()" :disabled="!dataValid">save</v-btn>
      <v-btn color="primary" @click="$emit(Emit.DONE)">Cancel</v-btn>
   </v-card-actions>
</template>

<script setup>
   import { computed, onMounted, ref } from 'vue'
   import { useEventStore } from '@/stores/eventStore'
   import DatePicker        from '@/components/util/DatePicker.vue'
   import { requiredRule } from '@/utils/utils'
   import { Emit, EventStates } from '@/utils/constants'
   
   const props = defineProps({ event: Object })
   const emit  = defineEmits([ Emit.DONE ])

   const eventStore = useEventStore()
   const name       = ref('')
   const desc       = ref('')
   const eventState = ref('')
   const dateContainer = ref({ date: new Date() })
   const dataValid  = ref(true)
   
   onMounted(() => {
      name.value       = props.event.name
      desc.value       = props.event.desc ?? ""
      eventState.value = props.event.state

      console.log("props.event", props.event)
      dateContainer.value.date = new Date(props.event.eventDate.toDate())
      console.log("dateContainer", dateContainer.value)
      
   })
   
   const save = () => {
      eventStore.updateEvent({
         id:    props.event.id,
         name:  name.value,
         desc:  desc.value,
         state: eventState.value,
         eventDate: dateContainer.value.date
      })
     
      emit(Emit.DONE)
   }
</script>

