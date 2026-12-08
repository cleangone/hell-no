<template>
   <v-card title="Event Images" class="edit-group-dialog">
      <template v-slot:append>
         <IconButton icon="mdi-close" @click="$emit(Emit.DONE)" class="admin-link"/>
      </template>
   
      <span class="text-left mt-n3">
         <TextButton text="Upload Image" @click="showUploadDialog=true" class="mx-3"/>
         <TextButton v-if="hasItems" text="Add item images" @click="addItemImages()" class="ml-n2"/>
      </span>

      <CropImage v-if="showCrop" :imageToCrop="imageToCrop" :cropImageType="cropImageType" 
         :uploadHandler="imageHandler" :uploadContext="uploadContext" @done="showCrop=false"/>

      <v-data-table v-else :headers="headers" :items="eventImages" item-key="id">
         <template v-slot:item.image="{ item }">
            <div width="100%" class="d-flex justify-center">
               <img :src="item.thumbUrl" height="60"/>
            </div>
         </template>
         <template v-slot:item.active="{ item }" >
            <div v-if="item.imageType == ImageType.EVENT" width="100%" class="d-flex justify-center">
               <v-checkbox v-model="item.active" @change="updateImage(item)" class="mt-5"/>
            </div>
         </template>
         <template v-slot:item.cropActions="{ item }">
            <div v-if="imageMgr.isUploadImage(item)" class="d-flex flex-column">
               <TextButton text="event crop" @click="cropImage(item)"/>
            </div>
         </template>
         <template v-slot:item.actions="{ item }">
            <DeleteButton @click="deleteImage(item)"/>
         </template>
      </v-data-table>
   </v-card>
   <v-dialog v-model="showUploadDialog" width="auto">
      <UploadImage :uploadHandler="imageHandler" :uploadContext="uploadContext" @done="showUploadDialog=false"/>
   </v-dialog>
</template>

<script setup>
   import { computed, ref } from 'vue'
   import { useEventStore } from '@/stores/eventStore'
   import { useEventMgr }   from '@/stores/eventMgr'
   import { useGalleryMgr } from '@/stores/galleryMgr'
   import { useImageMgr }   from '@/stores/image/imageMgr'
   import { useEventImageHandler } from '@/stores/image/eventImageHandler'
   import UploadImage  from '@/components/image/UploadImage.vue'
   import CropImage    from '@/components/image/CropImage.vue'
   import IconButton   from '@/components/util/IconButton.vue'
   import TextButton   from '@/components/util/TextButton.vue'
   import DeleteButton from '@/components/util/DeleteButton.vue'
   import { EventImageTypes, ImageType } from '@/utils/constants'
   import { Emit } from '@/utils/constants'
   
   const props = defineProps({ eventId: String })
   const emit  = defineEmits([Emit.DONE])

   const eventStore   = useEventStore()
   const eventMgr     = useEventMgr()
   const galleryMgr   = useGalleryMgr()
   const imageMgr     = useImageMgr()
   const imageHandler = useEventImageHandler()
   const showCrop  = ref(false)
   const imageToCrop = ref(null)
   const cropImageType = ref("")
   const showUploadDialog = ref(false)
   
   const headers = [
      { title: '',       key: 'image',       align: 'center', sortable: false },
      { title: 'Type',   value: 'imageType', align: 'center' },
      { title: 'Active', key: 'active',      align: 'center', sortable: false },
      { title: "",       key: "cropActions" },
      { title: '',       key: 'actions',     align: 'center', sortable: false }
   ]
   
   const event       = computed(() => eventStore.getEvent(props.eventId))
   const eventImages = computed(() => event.value?.images ?? [])
   const hasItems    = computed(() => event.value?.itemIds.length > 0)
   
   const uploadContext = computed(() => { return { uploadImageType: ImageType.UPLOAD, eventId: props.eventId }})
   
   const cropImage = (imageSet) => {
      imageToCrop.value = imageSet
      cropImageType.value = ImageType.EVENT
      showCrop.value = true
   }

   const addItemImages = () => { 
      const imageIds = eventImages.value.map(image => image.id)
      for (const item of eventMgr.getItems(props.eventId)) {
         for (const image of item.otherImages) {
            if (EventImageTypes.includes(image.imageType) && !imageIds.includes(image.id))  {
               // todo - move to imageMgr              
               const eventImage = galleryMgr.galleryImage(item, image, false)
               console.log("eventStore.addImage", eventImage)
               eventStore.addImage(props.eventId, eventImage)
               imageIds.push(eventImage.id)
            }
         }
      }
   }

   const updateImage  = (imageSet) => { eventStore.updateImage(props.eventId, imageSet) }
   const deleteImage  = (imageSet) => { eventStore.deleteImage(props.eventId, imageSet) }
</script>

<style>
</style>