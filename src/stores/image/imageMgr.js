import { defineStore } from 'pinia'
import { storage } from '@/firebase'
import { ref as storageRef, getDownloadURL, deleteObject } from 'firebase/storage'
import { dateUuid } from '@/utils/utils'
import { FileSuffix, ImageType } from '@/utils/constants'
   
export const useImageMgr = defineStore('imageMgr', () => {   
   const MAX_RETRIES  = 10
   const DELAY_MILLIS = 2000

   function createImageSet(imageType, subDir = null) {
      const id = dateUuid()
      const dir = "images/" + (subDir ? subDir + "/" : "")
      const filePath = dir + id 
      return { 
         id: id, 
         imageType: imageType,
         filePath:           filePath,
         mobileFilePath:     filePath + FileSuffix.MOBILE_SUFFIX,
         thumbFilePath:      filePath + FileSuffix.THUMB_SUFFIX,
         largeThumbFilePath: filePath + FileSuffix.LARGE_THUMB_SUFFIX
      }
   }

   function isUploadImage(imageSet) { return imageSet.imageType == ImageType.UPLOAD }
   function isUserImage(imageSet)   { return imageSet.imageType == ImageType.USER }
   function isActive(imageSet)      { return imageSet.active }
   function isActiveUserImage(imageSet) { return isUserImage(imageSet) && isActive(imageSet) }
   
   function waitForThumbUrls(imageSet, uploadHandler, uploadContext) {
      setTimeout(function() { retryThumbUrls(imageSet, uploadHandler, uploadContext) }, DELAY_MILLIS)
   }

   async function retryThumbUrls(imageSet, uploadHandler, uploadContext) {
      for (let i=0; i<MAX_RETRIES; i++) {
         try {
            await fetchThumbUrls(imageSet, uploadHandler, uploadContext)
            return
         } 
         catch (error) { 
            //console.log("Thumb error", error) 
            await new Promise(resolve => setTimeout(resolve, DELAY_MILLIS))
         }
      }
      console.log("Could not find Thumb Download URLs") 
   }  

   async function fetchThumbUrls(imageSet, uploadHandler, uploadContext) {
      console.log("Checking image thumbs")
      const mobileImageRef = storageRef(storage, imageSet.mobileFilePath)
      imageSet.mobileUrl = await getDownloadURL(mobileImageRef)
      
      const thumbImageRef = storageRef(storage, imageSet.thumbFilePath)
      imageSet.thumbUrl = await getDownloadURL(thumbImageRef)
      
      const largeThumbImageRef = storageRef(storage, imageSet.largeThumbFilePath)
      imageSet.largeThumbUrl = await getDownloadURL(largeThumbImageRef)
      
      console.log("Updating image thumbs", imageSet)
      uploadHandler.updateImageSet(imageSet, uploadContext)
   } 

   function updateActiveImage(imageSet, currImages) { 
      const updatedImages = []
      for (const image of currImages) {
         if (image.id == imageSet.id) {
            const updatedImage = { ...image }
            updatedImage.active = imageSet.active
            updatedImages.push(updatedImage)
         }
         else { updatedImages.push(image)}
      }     
      return updatedImages
   }
  
   async function deleteImages(imageSet) { 
      const deleteRefs = [ 
         storageRef(storage, imageSet.filePath),
         storageRef(storage, imageSet.thumbFilePath),
         storageRef(storage, imageSet.largeThumbFilePath) ]
      try {
         const deletePromises = deleteRefs.map((fileRef) => deleteObject(fileRef))
         await Promise.all(deletePromises)
      } 
      catch (error) {
         console.error("Failed to delete one or more files:", error);
         throw error; 
      }
   }

   return { 
      createImageSet, isUploadImage, isUserImage, isActive, isActiveUserImage, 
      waitForThumbUrls, updateActiveImage, deleteImages }
})
