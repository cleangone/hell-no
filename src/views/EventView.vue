<template>
   <v-row v-if="!viewMgr.isXs" no-gutters class="flex-nowrap mt-2">
      <v-col cols="2" class="d-flex justify-start flex-grow-0 flex-shrink-0">
      </v-col>
      <v-col cols="8" class="title d-flex justify-center align-center flex-grow-1 flex-shrink-0">
         {{ eventName }}
      </v-col>
      <v-col cols="2" class="d-flex justify-end align-center flex-grow-0 flex-shrink-0">
         <ThumbSizeButton class="mr-2"/>
         <ItemThumbConfig :origin="ItemOrigin.GROUP"/> 
         <EditButton v-if="canEdit" @click="showEditDialog=true" class="mr-n2"/>          
      </v-col>
   </v-row>
   <div class="mt-5 w-100">
      <v-row justify="space-around">
         <ItemThumb  v-for="item in displayItems" :key="item.id" :item="item" :origin="ItemOrigin.EVENT"/>
      </v-row>
   </div>

   <v-dialog v-model="showEditDialog" width="75%" height="90%">
      <EditEventCard :eventId="paramEvent.id" @done="showEditDialog=false"/>
   </v-dialog>
</template>

<script setup>
   import { computed, ref } from 'vue'
   import { useRoute } from 'vue-router'
   import { useUserStore }  from '@/stores/userStore'
   import { useEventStore } from '@/stores/eventStore'
   import { useEventMgr }   from '@/stores/eventMgr'
   import { useViewStore }  from '@/stores/viewStore'
   import { useViewMgr }    from '@/stores/viewMgr'
   import EditEventCard     from '@/components/event/EditEventCard.vue'
   import ItemThumb         from '@/components/item/thumb/ItemThumb.vue'
   import ItemThumbConfig   from '@/components/item/thumb/ItemThumbConfig.vue'
   import EditButton        from '@/components/util/EditButton.vue'
   import ThumbSizeButton   from '@/components/util/ThumbSizeButton.vue'
   import { toSortedSortDesc } from '@/utils/utils'
   import { ItemOrigin, Route } from '@/utils/constants'
    
   const route = useRoute()
   const userStore  = useUserStore()
   const eventStore = useEventStore()
   const eventMgr   = useEventMgr()
   const viewStore  = useViewStore()
   const viewMgr    = useViewMgr()
   const showEditDialog = ref(false)
   
   const paramEvent = computed(() => {
      const event = eventStore.getEvent(route.params.id)
      viewStore.setPageName(event?.name ?? "")
      return event
   })

   const eventName = computed(() => paramEvent.value?.name ?? "")
   const canEdit   = computed(() => userStore.userId && paramEvent.value?.userId == userStore.userId)
   
   const displayItems = computed(() => { 
      const items = eventMgr.getItems(route.params.id)
      return viewStore.setVisibleItems(ItemOrigin.EVENT, eventName.value, Route.EVENT.url + route.params.id, items) 
   })
</script>

<style>
</style>