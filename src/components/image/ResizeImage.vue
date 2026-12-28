<template>
   <HorizontalDiv v-if="imageToResize" class="mx-3">
      <div class="w-50 mr-5">
         <v-img :src="imgUrl"/>
      </div>
      <v-form v-model="dataValid" class="text-body-2 text-medium-emphasis">
         <div>
            Current WxH:
            <span class="ml-2 font-weight-bold text-high-emphasis">{{ imgWidth }} × {{ imgHeight }} px</span>
         </div>
         <HorizontalDiv class="mt-2 d-flex align-center">
            Resized WxH:
            <v-text-field v-model.number="targetWidth" type="text" inputmode="numeric" 
               density="compact" :rules="widthRule" hide-details="auto" width="6em" class="ml-2"/>
            <span v-if="targetHeight" class="ml-2 font-weight-bold text-high-emphasis"> x {{ targetHeight }} px</span>
         </HorizontalDiv>
         <v-alert v-if="error" type="error" variant="tonal" density="compact">
            {{ error }}
         </v-alert>
      </v-form>
   </HorizontalDiv>
   <div class="card-actions">
      <v-btn @click="handleResize" color="primary" variant="text" :disabled="!dataValid || isUploading">
         Create resized copy
      </v-btn>
      <v-btn @click="emit(Emit.DONE)" color="primary" variant="text">cancel</v-btn>
    </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { storage } from '@/firebase'
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage'
import { useUserStore } from '@/stores/userStore'
import { useImageMgr }  from '@/stores/image/imageMgr'
import HorizontalDiv    from '@/components/util/HorizontalDiv.vue'
import { Emit, ImageType } from '@/utils/constants'

const props = defineProps({ imageToResize: Object, uploadHandler: Object, uploadContext: Object })
const emit = defineEmits([Emit.DONE])

const CONTENT_TYPE = 'image/jpeg'
const QUALITY      = 0.9 
const userStore = useUserStore()
const imageMgr  = useImageMgr()
const targetWidth = ref(0)
const dataValid   = ref(true)
const error       = ref('')
const isUploading = ref(false)
const widthRule = [
  (v) => (v !== '' && v !== null && v !== undefined) || 'Required',
  (v) => (Number.isInteger(Number(v)) && !String(v).includes('.')) || 'Must be an integer',
  (v) => Number(v) > 0 || 'Must be greater than 0',
  (v) => Number(v) <= imgWidth.value || 'Must be less than original',
]

onMounted(() => {
   targetWidth.value = props.imageToResize.dimensions.width
})

const imgUrl    = computed(() => props.imageToResize.largeThumbUrl)
const imgWidth  = computed(() => props.imageToResize.dimensions.width)
const imgHeight = computed(() => props.imageToResize.dimensions.height)

const aspectRatio  = computed(() => imgWidth.value && imgHeight.value ? imgWidth.value / imgHeight.value : 0)
const targetHeight = computed(() => aspectRatio.value && targetWidth.value ? Math.round(targetWidth.value / aspectRatio.value) : 0)

async function handleResize() {
   error.value = ""
   isUploading.value = true

   try {      
      const img = await loadImageForCanvas(props.imageToResize.url)
      
      const canvas = document.createElement('canvas')
      canvas.width = targetWidth.value
      canvas.height = targetHeight.value

      const ctx = canvas.getContext('2d')
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

      const blob = await new Promise((resolve, reject) => {
         canvas.toBlob((b) => 
            (b ? resolve(b) : reject(new Error('Failed to create resized blob'))), CONTENT_TYPE, QUALITY)
      })

      const resizedImageSet = imageMgr.createImageSet(ImageType.RESIZED, userStore.userId)
      resizedImageSet.dimensions = { width: canvas.width, height: canvas.height }

      const imageRef = storageRef(storage, resizedImageSet.filePath)
      const snapshot = await uploadBytes(imageRef, blob, { contentType: CONTENT_TYPE })
      const downloadURL = await getDownloadURL(snapshot.ref)

      resizedImageSet.url = downloadURL
      resizedImageSet.thumbUrl = downloadURL
      resizedImageSet.largeThumbUrl = downloadURL

      props.uploadHandler?.addImageSet(resizedImageSet, props.uploadContext)
      imageMgr.waitForThumbUrls(resizedImageSet, props.uploadHandler, props.uploadContext)
      emit(Emit.DONE)
   } 
   catch (err) {
      console.error(err)
      error.value = err?.message || 'Failed to resize and upload image.'
   } 
   finally {
      isUploading.value = false
   }
}

function loadImageForCanvas(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Unable to load image for resizing (check CORS).'))
    img.src = src
  })
}

</script>

<style>
</style>