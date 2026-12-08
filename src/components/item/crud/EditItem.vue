<template>
   <v-form v-model="dataValid" class="mt-2">
      <div v-if="xs">
         <v-row>
            <v-col>
               <v-text-field v-model="currItemName"     label="Name/Title" :rules="requiredRule" class="ms-2"/>
               <v-text-field v-model="currAltName"      label="Alternate Name" class="ms-2"/>
               <v-text-field v-model="currItemSubtitle" label="Subtitle" class="ms-2"/>
               <v-select     v-model="currItemState"    label="Visibility" :items="ItemStates" class="ms-2"/>
               <v-text-field v-model="currYearCreated"  label="Year Created" :rules="optionalYearRule" class="ms-2"/>
               <v-combobox   v-model="artistOption"     label="Artist" :items="artistOptions" clearable compact class="ms-2"/> 
               <v-text-field v-model="currSize"         label="Size" class="ms-2"/>
               <v-checkbox   v-model="currItemWall"     label="Display on Art Wall" class="tight-checkbox"/> 
            </v-col>
         </v-row>
      </div>
      <div v-else>
         <v-row>
            <v-col cols="8">
               <v-row>      
                  <v-col cols="8"><v-text-field v-model="currItemName" label="Name/Title" :rules="requiredRule" class="ms-2"/></v-col> 
                  <v-col><v-select v-model="currItemState" label="Item State" :items="ItemStates" class="ms-2"/></v-col>
               </v-row> 
               <v-row no-gutters> 
                  <v-col cols="8"><v-text-field v-model="currItemSubtitle" label="Subtitle" class="ms-2"/></v-col> 
                  <v-col>
                     <v-select v-model="currEventId" label="Event" :items="events" 
                        item-title="name" item-value="id" clearable :clear-value="null" class="ms-2"/>
                  </v-col>
               </v-row>  
               <v-row no-gutters>      
                  <v-col cols="8"><v-text-field v-model="currAltName" label="Alternate Name" class="ms-2"/></v-col> 
                  <v-col><v-text-field v-model="currYearCreated" label="Year Created" class="ms-2"/></v-col>
               </v-row>  
               <v-row class="mt-n3">        
                  <v-col cols="12"><EditArtist :artistContainer="currPrimaryArtistContainer" class="ms-2"/></v-col>
               </v-row>
            </v-col>
            <v-col>
               <v-img v-if="primaryImage" :src="primaryImage.thumbUrl" width="200" class=""></v-img>
               <v-row v-else-if="isItemGroup(currItem)" class="d-flex justify-center">
                  <img v-for="childItem in childItems" :key="childItem.id" 
                     :src="childItem.primaryImage.thumbUrl" height="150"/>
               </v-row>
               <v-checkbox v-model="currItemWall" label="Display on Art Wall" class="tight-checkbox"/> 
            </v-col>
         </v-row>
         <v-row class="mt-n3 mr-1">
            <v-col cols="12">
               <div class="expansion">
                  <EditArtists title="Other Artists" :artistContainers="currOtherArtistsContainers"/>
               </div>
            </v-col>
         </v-row>
      </div>
      <v-row>    
         <v-col>
            <div class="mx-3 my-2 rounded edit-html-div">
               <div class="ms-3 pt-2 pb-1 text-caption text-grey-darken-1">Description</div>
               <div class="mx-3 pb-3">
                  <EditHtml :contentContainer="currItemDescContainer"/>
               </div>
            </div>
         </v-col>
      </v-row>
      <div v-if="xs && isMyItem">
         <v-row>
            <v-select v-model="xsComputedGalleries" :items="xsGalleriesOptions" label="Galleries" 
               item-title="name" return-object multiple class="ms-5"/>
         </v-row>
      </div>
      <div v-else-if="isMyItem" class="expansion">
         <v-expansion-panels multiple>
            <CheckboxExpansion type="Galleries" :checkboxes="galleryCheckboxes" class="mx-3"/>
            <CheckboxExpansion v-if="isGroup({state:currItemState})" type="Groups" :checkboxes="groupCheckboxes" class="mx-3"/>
         </v-expansion-panels>
      </div>
   </v-form>
   <div style="min-height:75px"></div>
   <div class="float-bottom">  
      <v-btn @click="save()" :disabled="!dataValid" color="primary" class="mr-4">save</v-btn>
      <v-btn v-if="nextItems.length" @click="setNextCurrItem()" color="primary" class="mr-4">next</v-btn>
      <v-btn @click="$emit(Emit.DONE)" color="primary">cancel</v-btn>
   </div>
</template>

<script setup>
   import { computed, onMounted, ref } from 'vue'
   import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'
   import { useUserStore }    from '@/stores/userStore'
   import { useItemStore }    from '@/stores/itemStore'
   import { useGalleryStore } from '@/stores/galleryStore'
   import { useGalleryMgr }   from '@/stores/galleryMgr'
   import { useGroupStore }   from '@/stores/groupStore'
   import { useGroupMgr }     from '@/stores/groupMgr'
   import { useEventStore }   from '@/stores/eventStore'
   import { useArtistMgr }    from '@/stores/artistMgr'
   import { useWallStore }    from '@/stores/wallStore'
   import { useWallMgr }      from '@/stores/wallMgr'
   import { useNotificationMgr } from '@/stores/notificationMgr'
   import EditArtist          from './EditArtist.vue'
   import EditArtists         from './EditArtists.vue'
   import EditHtml            from '@/components/util/EditHtml.vue'
   import CheckboxExpansion   from '@/components/util/CheckboxExpansion.vue'
   import { isGroup, optionalYearRule, requiredRule, sortByName } from '@/utils/utils'
   import { Emit, ItemStates, ItemType, State } from '@/utils/constants'
   
   const props = defineProps({item: Object, items: Array})
   const emit  = defineEmits([Emit.DONE])

   const breakpoints = useBreakpoints(breakpointsTailwind)
   const xs = breakpoints.smaller('sm')   
   const userStore    = useUserStore()
   const itemStore    = useItemStore()
   const galleryStore = useGalleryStore()
   const galleryMgr   = useGalleryMgr()
   const groupStore   = useGroupStore()
   const groupMgr     = useGroupMgr()
   const eventStore   = useEventStore()
   const artistMgr    = useArtistMgr()
   const wallStore    = useWallStore()
   const wallMgr      = useWallMgr()
   const notificationMgr = useNotificationMgr()
   const currItem = ref({})
   const currItemName     = ref('')
   const currAltName      = ref('')
   const currItemSubtitle = ref('')
   const currItemState    = ref('')
   const currYearCreated  = ref(null)
   const currItemDescContainer = ref({ content: "" })
   const currItemWall = ref(false)  
   const currPrimaryArtistContainer = ref(artistMgr.defaultArtistContainer) 
   const currOtherArtistsContainers = ref([]) 
   const currItemGalleries = ref([])   
   const currItemGroups    = ref([])      
   const currEventId       = ref(null)      
   const currItemGalleryCheckboxes = ref([])
   const currItemGroupCheckboxes   = ref([])
   const nextItems = ref([])
   const dataValid = ref(true)

   onMounted(() => { 
      if (props.item)  { nextItems.value.push(props.item) }
      if (props.items) { nextItems.value.push(...props.items) }
      setNextCurrItem()
   })

   const setNextCurrItem = () => {
      if (nextItems.value.length) { setCurrItem(nextItems.value.shift()) }
      else { setCurrItem({}) }
   }

   const setCurrItem = (item) => {
      console.log("setCurrItem", item)
      currItem.value = item
      currItemName.value = item.name
      currAltName.value = item.alternateName ? item.alternateName : ""
      currItemSubtitle.value = item.subtitle ? item.subtitle : ""
      currItemState.value = item.state
      currYearCreated.value = item.yearCreated
      currItemDescContainer.value.content = item.desc ? item.desc : ""
      currEventId.value = item.eventId 
      currPrimaryArtistContainer.value = artistMgr.getArtistContainer(item.primaryArtist)
      currOtherArtistsContainers.value = artistMgr.getArtistContainers(item.otherArtists)
      currItemWall.value = wallStore.myWallIncludesItem(item.id)
      
      const galleryCheckboxContainer  = galleryMgr.getCheckboxes(item.galleryIds ?? [])
      currItemGalleryCheckboxes.value = galleryCheckboxContainer.checkboxes
      currItemGalleries.value         = galleryCheckboxContainer.selectedGalleries

      const groupCheckboxContainer  = groupMgr.getCheckboxes(item.groupIds ?? [])
      currItemGroupCheckboxes.value = groupCheckboxContainer.checkboxes
      currItemGroups.value          = groupCheckboxContainer.selectedGroups
   }

   // todo - remove - left over from when admin could edit items
   const isMyItem = computed(() => currItem.value && currItem.value.userId == userStore.userId)

   // handle situations where prop item images updated after component mounted
   const primaryImage = computed(() => 
      props.item && (currItem.value.id == props.item.id) ? props.item.primaryImage : currItem.value.primaryImage)
   const childItems = computed(() => 
      props.item && (currItem.value.id == props.item.id) ? props.item.childItems : currItem.value.childItems)

   const selectedGalleryIds = computed(() => selectedCheckboxIds(currItemGalleryCheckboxes.value))
   const selectedGroupIds   = computed(() => selectedCheckboxIds(currItemGroupCheckboxes.value))
   const selectedCheckboxIds = (checkboxes) => { 
      const ids = []
      for (const checkbox of checkboxes) {
         if (checkbox.isSelected) { ids.push(checkbox.id) }
      }
      return ids 
   }

   const events = computed(() => eventStore.publicEvents)

   // computed vars to drive changes to component
   const galleryCheckboxes = computed(() => currItemGalleryCheckboxes.value) 
   const groupCheckboxes   = computed(() => currItemGroupCheckboxes.value) 
   
   const isItemGroup = (item) => { return item.type == ItemType.GROUP }
   
   const xsGalleriesOptions   = computed(() => galleryStore.myGalleries)
   const xsSelectedGalleryIds = computed(() => currItemGalleries.value.map(({id}) => id)) 
   const xsComputedGalleries  = computed({ 
      get() { return currItemGalleries.value },
      set(galleries) { currItemGalleries.value = sortByName(galleries) }
   })

   const save = () => {
      const existingGalleryIds = currItem.value.galleryIds ?? []
      const updatedGalleryIds = xs.value ? [ ...xsSelectedGalleryIds.value ] : [ ...selectedGalleryIds.value ]

      const addItemToGalleries = []
      for (const galleryId of updatedGalleryIds) {
         if (!existingGalleryIds.includes(galleryId)) { addItemToGalleries.push(galleryId) }
      }

      const deleteItemFromGalleries = []
      for (const galleryId of existingGalleryIds) {
         if (!updatedGalleryIds.includes(galleryId)) { deleteItemFromGalleries.push(galleryId) }
      }
      
      // check for group notifications 
      const notificationGroupIds = []  
      if (currItemState.value == State.GROUP) {
         const updatedGroupIds = selectedGroupIds.value
         if (currItemState.value == currItem.value.state) {
            // item was already GROUP - add new groupIds
            const existingGroupIds = currItem.value.groupIds ?? []
            for (const groupId of updatedGroupIds ) {
               if (!existingGroupIds.includes(groupId)) { notificationGroupIds.push(groupId) }
            }
         }
         else {
            // item has been changed to GROUP - add all groupIds
            notificationGroupIds.push(...updatedGroupIds)
         } 
      }

      const itemToUpdate = {
         id: currItem.value.id,
         name: currItemName.value,
         alternateName: currAltName.value,
         subtitle:   currItemSubtitle.value,
         desc:       currItemDescContainer.value.content,
         galleryIds: updatedGalleryIds,
         groupIds:   selectedGroupIds.value,
         eventId:    currEventId.value,
         primaryArtist: artistMgr.getArtistFromContainer(currPrimaryArtistContainer.value),
         otherArtists:  artistMgr.getArtistsFromContainers(currOtherArtistsContainers.value),
         onUserWall: currItemWall.value
      }

      if (currItemState.value   != currItem.value.state)       { itemToUpdate.state = currItemState.value }
      if (currYearCreated.value != currItem.value.yearCreated) { itemToUpdate.yearCreated = currYearCreated.value }
      
      if (addItemToGalleries.length || deleteItemFromGalleries.length) {
         const contributingGalleryOwnerIds = []
         for (const gallery of galleryStore.myContributingGalleries ) {
            if (updatedGalleryIds.includes(gallery.id)) { contributingGalleryOwnerIds.push(gallery.userId) }
         }
         itemToUpdate.contributingGalleryOwnerIds = contributingGalleryOwnerIds
      }

      const contentModified = currItem.value.primaryArtist?.id != itemToUpdate.primaryArtist?.id
      // console.log("contentModified", contentModified)
      itemStore.updateItem(itemToUpdate, contentModified)
      
      for (const groupId of notificationGroupIds ) {
         const group = groupStore.getMyGroup(groupId)
         if (group) { notificationMgr.addGroupItemNotification(group, itemToUpdate) }
         else { console.log("Could find group to send group item notifiction to groupId", groupId) }
      }
   
      for (const galleryId of addItemToGalleries) { 
         const { id, primaryImage, otherImages } = currItem.value
         galleryStore.addItem(galleryId, { id, name: currItemName.value, primaryImage, otherImages }) 
      }

      for (const galleryId of deleteItemFromGalleries) { 
         // const dateContentModified = galleryMgr.latestOtherItemContentModified(galleryId, currItem.value.id)
         galleryMgr.removeItemId(galleryId, currItem.value.id) 
      }
       
      const wallIncludesItem = wallMgr.userWallIncludesItem(currItem.value.userId, currItem.value.id)
      if (currItemWall.value && !wallIncludesItem) {
      // if (currItemWall.value && !wallStore.myWallIncludesItem(currItem.value.id)) { 
         const itemForWall = { 
            id: currItem.value.id,
            name: currItemName.value,
            userId: currItem.value.userId,
            primaryImage: currItem.value.primaryImage, 
            primaryArtist: itemToUpdate.primaryArtist
         }
         wallStore.addWallItem(currItem.value.userId, itemForWall, currItem.value.primaryImage) 
      }
      else if (!currItemWall.value && wallIncludesItem) { 
         removeWallItem(currItem.value.id, currItem.value.userId)
      }

      // any logged in user can edit an event
      if (currEventId.value != currItem.value.eventId) { 
         if (currItem.value.eventId) { eventStore.deleteItemId(currItem.value.eventId, currItem.value.id) }
         if (currEventId.value) { eventStore.addItemId(currEventId.value, currItem.value.id) }
      }

      if (nextItems.value.length) { setCurrItem(nextItems.value.shift()) }
      else { emit(Emit.DONE) }
   }
</script>

<style>
.expansion { 
   margin: 0 20px 0 10px;  /* top right bottom left */
}
</style>
