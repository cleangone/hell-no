import { computed } from 'vue'
import { defineStore } from 'pinia'
import { db } from '@/firebase'
import { collection, doc, query, where, setDoc, updateDoc, deleteDoc, arrayUnion, arrayRemove, serverTimestamp } from "firebase/firestore"
import { useFirestore } from '@vueuse/firebase/useFirestore'
import { useUserStore } from './userStore'
import { dateUuid } from '@/utils/utils'
import { State } from '@/utils/constants'   
   
/*
   Event
      id
      name
      sortName - optional
      userId
      state: State: PUBLIC, PRIVATE
      eventDate
      desc
      itemIds[]
      images[]
         id
         itemId 
         // todo - should event have a wall?
         imageType: EventImageTypes: ImageType: EVENT, HEADER, BACKGROUND
         name
         active 
         url
         thumbUrl 
         dimensions
         originalDimensions
         originalLargeThumbUrl
      dateCreated
      dateModified
      dateContentModified
*/

const TABLE = 'events'

export const useEventStore = defineStore('event', () => {
   const userStore = useUserStore()
   
   const eventCollection = collection(db, TABLE)
   function eventDoc(id) { return doc(db, TABLE, id) }

   const events = useFirestore(eventCollection)      
   const eventIdToEvent = computed(() => { return events.value ? new Map(events.value.map((obj) => [obj.id, obj])) : new Map() })   
   function getEvent(id) { return eventIdToEvent.value ? eventIdToEvent.value.get(id) : null }
   

   const myEventsQuery = computed(() => userStore.userId && query(eventCollection, where('userId', '==', userStore.userId)))
   const myEvents      = useFirestore(myEventsQuery, [])
   
   //
   // publicEvents
   //
   const publicEventsQuery = computed(() => query(eventCollection, where('state', '==', State.PUBLIC)) )
   const publicEvents = useFirestore(publicEventsQuery, [])
   const publicEventIdToEvent = computed(() => { return publicEvents.value ? new Map(publicEvents.value.map((obj) => [obj.id, obj])) : new Map() })   
   function getPublicEvent(id) { return publicEventIdToEvent.value ? publicEventIdToEvent.value.get(id) : null }
   
   //
   // CRUD
   //
   function addEvent(event) {
      const eventToAdd = { ...event, id:dateUuid(), itemIds:[], images:[], 
         dateCreated:serverTimestamp(), dateModified:serverTimestamp(), dateContentModified:serverTimestamp() }
      setDoc(eventDoc(eventToAdd.id), eventToAdd)
      return eventToAdd.id
   }
   function updateEvent(event) { updateEventDoc(event.id, event) }
   function deleteEvent(id)    { deleteDoc(doc(eventCollection, id)) }

   //
   // Items
   //
   function addItemId(eventId, itemId) {
      updateEventDoc(eventId, { itemIds: arrayUnion(itemId), dateContentModified:serverTimestamp() }) }
   function deleteItemId(eventId, itemId) { updateEventDoc(eventId, { itemIds: arrayRemove(itemId) }) }

   //
   // Images
   //
   function addImage(eventId, eventImage) { updateEventDoc(eventId, { images: arrayUnion(eventImage) }) }

   function updateImage(eventId, eventImage) {
      // update image or add if it is not found
      const event = eventIdToEvent.value.get(eventId)
      const updatedImages = []
      let imageUpdated = false
      for (const image of event.images) {
         if (image.id == eventImage.id && !imageUpdated) { 
            updatedImages.push(eventImage)
            imageUpdated = true 
         }
         else { updatedImages.push(image) }
      }

      if (!imageUpdated) { updatedImages.push(eventImage) }
      updateEventDoc(eventId, { images: updatedImages }) 
   }

   function deleteImage(eventId, image){ updateEventDoc(eventId, { images: arrayRemove(image) }) }

   function updateEventDoc(id, eventUpdate) {
      updateDoc(eventDoc(id), { ...eventUpdate, dateModified:serverTimestamp() })
   }

   return { 
      events, myEvents, publicEvents, getEvent, getPublicEvent, addEvent, updateEvent, deleteEvent,
      addItemId, deleteItemId, addImage, updateImage, deleteImage
   }
})
