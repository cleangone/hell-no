<template>
   <v-container v-if="!viewMgr.isMobile" class="pa-0 mt-1 pb-3 width-100">
      <v-row no-gutters class="d-flex align-center flex-nowrap">
         <v-col cols="1" class="d-flex justify-start flex-grow-0 flex-shrink-0">
         </v-col>
         <v-col cols="1" class="flex-grow-1 flex-shrink-0" style="min-width: 100px; max-width: 100%;">
            <div class="title">Events</div>
         </v-col>      
         <v-col cols="1" class="d-flex flex-grow-0 flex-shrink-0 justify-end">
            <ThumbSizeButton :thumbType="ThumbType.GALLERY"/>
         </v-col>
      </v-row>
   </v-container>

   <div v-for="event in thumbEvents" :key="event.id" class="mt-1">
      <EventThumb :event="event"/>
   </div>
</template>

<script setup>
   import { computed, onMounted, ref, watch } from 'vue'
   import { useSeoMeta } from '@unhead/vue'
   import { useEventMgr }     from '@/stores/eventMgr'
   import { useViewStore }    from '@/stores/viewStore'
   import { useViewMgr }      from '@/stores/viewMgr'
   import EventThumb          from '@/components/event/thumb/EventThumb.vue'
   
   import Avatar              from '@/components/user/avatar/Avatar.vue'
   import UserLinkAvatar      from '@/components/user/avatar/UserLinkAvatar.vue'
   import HorizontalDiv       from '@/components/util/HorizontalDiv.vue'
   import SortButton          from '@/components/util/SortButton.vue'
   import ThumbSizeButton     from '@/components/util/ThumbSizeButton.vue'
   import ToolTip             from '@/components/util/ToolTip.vue'
   import { handleError, isPrivate } from '@/utils/utils'
   import { Defaults, GalleryThumbOptions, Route, ThumbType } from '@/utils/constants'
  
   const eventMgr     = useEventMgr()
   const viewStore    = useViewStore()
   const viewMgr      = useViewMgr()
   const sortByDate   = ref(true)
   
   useSeoMeta({ title: "Hell-No Events" })
   onMounted(async() => {
      if (!viewStore.isInitialized) { viewMgr.init() }
   })

   const thumbEvents = computed(() => eventMgr.thumbEvents)   
</script>

<style>
</style>
