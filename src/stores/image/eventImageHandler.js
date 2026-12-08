import { defineStore } from 'pinia'
import { useEventStore } from '@/stores/eventStore'   

export const useEventImageHandler = defineStore('eventImageHandler', () => {   
   const eventStore = useEventStore()
   
   function addImageSet(imageSet, context)    { eventStore.addImage(context.eventId, imageSet) }
   function updateImageSet(imageSet, context) { eventStore.updateImage(context.eventId, imageSet) }

   return { addImageSet, updateImageSet }
})
