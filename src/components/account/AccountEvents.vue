<template>
   <div v-if="showEvents" class="text-left">
      <div class="text-h5">
         Events
         <TextButton @click="showAddDialog=true" text="Add Event"/>
      </div>
      <v-data-table :headers="headers" :items="events">
         <template v-slot:item.images="{ item }">
            <span v-if="thumb(item.images)" style="min-width:90px" class="d-flex align-center">
               <img :src="thumb(item.images).thumbUrl" height="40" @click="editImages(item)" class="pointer"/>
               <span v-if="item.images.length>1" class="ml-1">({{ item.images.length }})</span>
            </span>
            <IconButton v-else icon="mdi-image" @click="editImages(item)" class="justify-self-center align-self-center"></IconButton>
         </template>
         <template v-slot:item.name="{ item }">
            <a @click="showEventItems(item)" class="admin-link">{{ item.name }}</a>
         </template> 
         <template v-slot:item.eventDate="{ item }">
            {{ item.eventDate ? item.eventDate.toDate().toLocaleDateString() : "" }}
         </template> 
         <template v-slot:item.itemCount="{ item }">
            {{ item.itemIds.length > 0 ? item.itemIds.length : "" }}
         </template> 
         <template v-slot:item.dateCreated="{ item }">
            {{ item.dateCreated ? item.dateCreated.toDate().toLocaleDateString() : "" }}
         </template>
         <template v-slot:item.actions="{ item }">
            <EditButton   @click="editEvent(item)"/>
            <DeleteButton @click="deleteEvent(item)" :disabled="disableDelete(item)"/>
         </template>
      </v-data-table>
   </div>
   <div v-else class="text-left">
      <AccountEventItems :eventId="selectedEvent.id" @done="showEvents=true"/>
   </div>

   <v-dialog v-model="showAddDialog" width="auto">
      <AddEvent :userId="userStore.userId" @done="showAddDialog=false"/>
   </v-dialog>
   <v-dialog v-model="showEditDialog" width="auto">
      <EditEventCard :eventId="selectedEvent.id" :showImages="editEventImages" @done="showEditDialog=false"/>
   </v-dialog>
   <v-dialog v-model="showDeleteDialog" width="auto">
      <DeleteEvent :event="selectedEvent" @done="showDeleteDialog=false"/>
   </v-dialog>
</template>

<script setup>
   import { computed, ref } from 'vue'
   import { useUserStore }  from '@/stores/userStore'
   import { useEventStore } from '@/stores/eventStore'
   import AccountEventItems from './AccountEventItems.vue'
   import AddEvent      from '@/components/event/AddEvent.vue'
   import EditEventCard from '@/components/event/EditEventCard.vue'
   import DeleteEvent   from '@/components/event/DeleteEvent.vue'
   import EditButton    from '@/components/util/EditButton.vue'
   import DeleteButton  from '@/components/util/DeleteButton.vue'
   import IconButton    from '@/components/util/IconButton.vue'
   import TextButton    from '@/components/util/TextButton.vue'
   import { ImageType } from '@/utils/constants'
   
   const userStore  = useUserStore()
   const eventStore = useEventStore()
   const showEvents       = ref(true)
   const selectedEvent    = ref({})
   const editEventImages  = ref(false)
   const showAddDialog    = ref(false)
   const showEditDialog   = ref(false)
   const showDeleteDialog = ref(false)
   
   const headers = [
      { title: 'Name',       key: 'name', value: 'name',                  sortable: true },
      { title: 'Event Date', key: 'eventDate',            align: 'center' },
      { title: 'Images',     key:'images',                align: 'center' },
      { title: 'Items',      key:'itemCount',             align: 'center' },
      { title: 'Description',             value: 'desc' },
      { title: 'Status',                  value: 'state', align: 'center' },
      { title: 'Created',    key:'dateCreated',           align: 'center' },  
      { title: '',           key: "actions" },
   ]

   const events = computed(() => eventStore.myEvents)

   const thumb = (images) => { 
      for (const image of images) {
         if (image.imageType == ImageType.EVENT && image.active) { return image }
      }
      return null      
   }

   const disableDelete = (event) => { return event.itemCount > 0 } 

   const showEventItems = (event) => {
      selectedEvent.value = event
      showEvents.value = false
   }

   const editImages = (event) => {
      selectedEvent.value = event
      editEventImages.value = true
      showEditDialog.value = true
   }
   
   const editEvent = (event) => {
      selectedEvent.value = event
      editEventImages.value = false
      showEditDialog.value = true
   }

   const deleteEvent = (event) => {
      selectedEvent.value = event
      showDeleteDialog.value = true
   }
</script>

<style>
</style>
