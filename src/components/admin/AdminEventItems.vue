<template>
   <div>
      <v-row no-gutters class="d-flex align-left flex-nowrap">
         <v-col class="text-h6 flex-grow-1 flex-shrink-0">
            <a @click="$emit(Emit.DONE)" class="admin-link">Events</a> > {{ event.name }}
            <span v-if="viewTable">
               <TextButton v-if="thumbItems.length" @click="viewTable=false" text="Reorder Items"/>
            </span>
            <span v-else><TextButton @click="viewTable=true" text="View Table"/></span>
         </v-col>
      </v-row>

      <v-data-table v-if="viewTable" :headers="itemHeaders" 
            :items="eventItems" item-key="id" items-per-page="50" :custom-key-sort="customKeySort">
         <template v-slot:header.actions="{}">
            <div class="d-flex align-center justify-center">
               <ToolTipHover text="Remove from Event" v-slot="{ props }">
                  <IconButton v-bind="props" icon="mdi-information-outline" class="admin-link"/>
               </ToolTipHover>
            </div>
         </template>
         <template v-slot:item.image="{ item }">
            <span style="min-width:90px" class="d-flex justify-center align-center">
               <TableThumb :item="item"/>
            </span>
         </template>
         <template v-slot:item.dateModified="{ item }">
            {{ item.dateModified ? item.dateModified.toDate().toLocaleDateString() : "" }}
         </template>
         <template v-slot:item.actions="{ item }">
            <IconButton icon="mdi-folder-remove" @click="removeItemFromEvent(item)" class="admin-link"/>
         </template>
      </v-data-table>

      <!-- thumbs for reorder -->
      <div v-else class="ma-4">
         <draggable v-model="thumbItems" item-key="id" class="main">
            <template #item="{element}">
               <v-card :width="thumbWidth(element)" class="mx-2 my-1 mcard bg-grey-lighten-4">
                  <v-card-text class="text-center my-0 py-0">
                    <v-icon icon="mdi-drag" color="blue-darken-2" class="justify-center"></v-icon>
                  </v-card-text>
                  <v-row v-if="isItemGroup(element)" no-gutters class="d-flex justify-center">
                     <img v-for="childItem in element.childItems" :key="childItem.id" 
                        :src="childItem.primaryImage.thumbUrl" :height="THUMB_HEIGHT"/>
                  </v-row>
                  <v-img v-else :src="element.primaryImage.thumbUrl" class="pa-1"></v-img>
                  <v-card-text class="pa-0 text-center font-weight-bold">{{ element.name }}</v-card-text>
               </v-card>
            </template>
         </draggable>
      </div>
   </div>
</template>

<script setup>
   import { computed, ref } from 'vue'
   import draggable from 'vuedraggable'
   import { useEventStore } from '@/stores/eventStore'
   import { useEventMgr }   from '@/stores/eventMgr'
   import { useItemStore }  from '@/stores/itemStore'
   import { useItemMgr }    from '@/stores/itemMgr'
   import { useViewStore }  from '@/stores/viewStore'
   import TableThumb   from '@/components/account/TableThumb.vue'
   import IconButton   from '@/components/util/IconButton.vue'
   import TextButton   from '@/components/util/TextButton.vue'
   import ToolTipHover from '@/components/util/ToolTipHover.vue'
   import { Defaults, Emit, ItemOrigin, Route } from '@/utils/constants'
   
   const props = defineProps([ 'eventId' ])
   const emit = defineEmits([Emit.DONE])

   const THUMB_HEIGHT = 200
   const eventStore   = useEventStore()
   const eventMgr     = useEventMgr()
   const itemStore    = useItemStore()
   const itemMgr      = useItemMgr()
   const viewStore    = useViewStore()
   const viewTable    = ref(true) 

   const itemHeaders = computed(() => { 
      return [
         { title: 'ID',      key: 'id',                 align: ' d-none' }, // hide column, keep data
         { title: '',            value: 'position',     align: 'center', sortable: true },
         { title: 'Name',        value: 'name',                          sortable: true },
         { title: 'Image',       value: 'image',        align: 'center' },
         { title: 'Visibility',  value: 'state',        align: 'center' },
         { title: 'Modified',    value: 'dateModified', align: 'center', sortable: true },
         { title: '',        key: "actions",            align: 'center', sortable: false }
      ]
   })

   const customKeySort = {
      name: (a, b) => { return a.localeCompare(b) }, 
      primaryArtist: (a, b) => { return a.name.localeCompare(b.name) } 
   } 

   const event      = computed(() => eventStore.getEvent(props.eventId))
   const eventItems = computed(() => { 
      let position = 1
      const displayItems = []
      for (const item of eventMgr.getItems(props.eventId) ) {
         displayItems.push({ ...item, position: position++ }) 
      }
      return viewStore.setVisibleItems(ItemOrigin.ADMIN, "Admin", Route.USER.url, displayItems)
   })

   // items for thumb drag/drop reordering 
   const thumbItems = computed({ 
      get() {
         const displayItems = [ ...eventItems.value ]
         displayItems.sort(function(a, b){return a.position - b.position}) 
         return viewStore.setVisibleItems(ItemOrigin.ADMIN, "Admin", Route.USER.url, displayItems)
      },
      set(updatedItemArray) {
         // save the itemIds in the new order
         const eventItemIds = updatedItemArray.map(item => item.id)
         eventStore.updateEvent({ id: props.eventId, itemIds: eventItemIds })
      }
   })
  
   const isItemGroup = (item) => { return itemMgr.isItemGroup(item)  }
   const thumbWidth  = (item) => { 
      if (isItemGroup(item)) { return groupWidth(item) }

      const aspectRatio = itemMgr.itemAspectRatio(item)
      const targetWidth = Math.round(THUMB_HEIGHT * aspectRatio)
      return targetWidth > Defaults.MAX_THUMB_SIDE ? Defaults.MAX_THUMB_SIDE : targetWidth
   }

   const groupWidth = (item) => { 
      let totalWidth = 0
      let totalHeight = 0
      for (const childItem of item.childItems) {
         totalWidth += childItem.primaryImage.dimensions.width
         totalHeight += childItem.primaryImage.dimensions.height
      }
      const avgHeight = totalHeight/item.childItems.length
      const aspectRatio = totalWidth / avgHeight
      const targetWidth = Math.round(THUMB_HEIGHT * aspectRatio)
      return targetWidth.toString()
   }

   const removeItemFromEvent = (item) => { 
      itemStore.updateItem({ id: item.id, eventId: null}, false) // contentModified false
      eventStore.deleteItemId(props.eventId, item.id) 
   }   
   
</script>

<style>
.main {
  display: flex;
  flex-wrap: wrap;
}
.card {
   display: inline-block;
}
</style>
