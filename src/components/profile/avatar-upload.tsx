'use client'

import React, { useState, useRef, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import ReactCrop, { type Crop, centerCrop, makeAspectCrop } from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'
import imageCompression from 'browser-image-compression'
import { Camera, Upload, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Avatar } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

interface AvatarUploadProps {
  currentUrl?: string | null
  userId: string
  name: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  onUploadComplete?: (url: string) => void
  className?: string
}

function centerAspectCrop(mediaWidth: number, mediaHeight: number, aspect: number) {
  return centerCrop(
    makeAspectCrop(
      {
        unit: '%',
        width: 90,
      },
      aspect,
      mediaWidth,
      mediaHeight
    ),
    mediaWidth,
    mediaHeight
  )
}

export function AvatarUpload({ currentUrl, userId, name, size = 'xl', onUploadComplete, className }: AvatarUploadProps) {
  const [avatarUrl, setAvatarUrl] = useState<string | null>(currentUrl || null)
  const [isUploading, setIsUploading] = useState(false)
  const [isCropModalOpen, setIsCropModalOpen] = useState(false)
  
  // Crop state
  const [imgSrc, setImgSrc] = useState('')
  const imgRef = useRef<HTMLImageElement>(null)
  const [crop, setCrop] = useState<Crop>()
  const [completedCrop, setCompletedCrop] = useState<any>()
  const [zoom, setZoom] = useState(1)
  const [rotate, setRotate] = useState(0)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      const file = acceptedFiles[0]
      const reader = new FileReader()
      reader.addEventListener('load', () => setImgSrc(reader.result?.toString() || ''))
      reader.readAsDataURL(file)
      setIsCropModalOpen(true)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
    },
    maxFiles: 1,
  })

  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { width, height } = e.currentTarget
    setCrop(centerAspectCrop(width, height, 1))
  }

  async function handleCropSave() {
    if (!completedCrop || !imgRef.current) return
    setIsUploading(true)

    try {
      // 1. Get cropped image as blob
      const image = imgRef.current
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('No 2d context')

      const scaleX = image.naturalWidth / image.width
      const scaleY = image.naturalHeight / image.height

      canvas.width = completedCrop.width
      canvas.height = completedCrop.height

      ctx.imageSmoothingQuality = 'high'

      ctx.translate(-completedCrop.x * scaleX, -completedCrop.y * scaleY)
      ctx.translate(image.naturalWidth / 2, image.naturalHeight / 2)
      ctx.rotate((rotate * Math.PI) / 180)
      ctx.scale(zoom, zoom)
      ctx.translate(-image.naturalWidth / 2, -image.naturalHeight / 2)
      
      ctx.drawImage(
        image,
        0, 0, image.naturalWidth, image.naturalHeight,
        0, 0, image.naturalWidth, image.naturalHeight
      )

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (!blob) reject(new Error('Canvas is empty'))
          else resolve(blob)
        }, 'image/webp', 1)
      })

      // 2. Compress image
      const compressedFile = await imageCompression(blob as File, {
        maxSizeMB: 1,
        maxWidthOrHeight: 512,
        useWebWorker: true,
      })

      // 3. Upload to Supabase
      const supabase = createClient()
      const fileName = `${userId}-${Date.now()}.webp`
      const { data, error } = await supabase.storage
        .from('avatars')
        .upload(fileName, compressedFile, { upsert: true })

      if (error) throw error

      // 4. Update UI
      const { data: publicUrlData } = supabase.storage.from('avatars').getPublicUrl(fileName)
      setAvatarUrl(publicUrlData.publicUrl)
      onUploadComplete?.(publicUrlData.publicUrl)

      // Optionally update user profile in db
      await supabase.from('users').update({ avatarUrl: publicUrlData.publicUrl }).eq('id', userId)
      
    } catch (e) {
      console.error(e)
    } finally {
      setIsUploading(false)
      setIsCropModalOpen(false)
    }
  }

  const avatarSizeClasses = {
    sm: 'w-10 h-10',
    md: 'w-16 h-16',
    lg: 'w-20 h-20',
    xl: 'w-24 h-24 text-2xl border-4',
  }

  return (
    <>
      <div {...getRootProps()} className={cn("relative group cursor-pointer inline-block rounded-full", className)}>
        <input {...getInputProps()} />
        <Avatar
          src={avatarUrl ?? undefined}
          fallback={name.substring(0, 2).toUpperCase()}
          size={size}
          className={cn(avatarSizeClasses[size], "border-[var(--popover)] transition-opacity group-hover:opacity-80")}
        />
        
        {/* Hover Overlay */}
        <div className={cn(
          "absolute inset-0 bg-black/60 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity",
          isDragActive && "opacity-100 bg-primary/80"
        )}>
          {isUploading ? (
            <Loader2 className="w-6 h-6 text-white animate-spin" />
          ) : (
            <>
              <Camera className="w-6 h-6 text-white mb-1" />
              <span className="text-[10px] font-medium text-white">
                {isDragActive ? "Drop here" : "Change"}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Crop Modal */}
      <Modal open={isCropModalOpen} onClose={() => setIsCropModalOpen(false)} title="Crop Profile Photo" size="md">
        <div className="flex flex-col items-center gap-4">
          {!!imgSrc && (
            <ReactCrop
              crop={crop}
              onChange={(_, percentCrop) => setCrop(percentCrop)}
              onComplete={(c) => setCompletedCrop(c)}
              aspect={1}
              circularCrop
            >
              <img
                ref={imgRef}
                alt="Crop me"
                src={imgSrc}
                style={{ transform: `scale(${zoom}) rotate(${rotate}deg)` }}
                onLoad={onImageLoad}
                className="max-h-[50vh] w-auto object-contain"
              />
            </ReactCrop>
          )}

          <div className="flex flex-col gap-2 w-full mt-4">
            <div className="flex justify-between text-sm">
              <span>Zoom</span>
              <input
                type="range"
                min={1}
                max={3}
                step={0.1}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-2/3"
              />
            </div>
            <div className="flex justify-between text-sm">
              <span>Rotate</span>
              <input
                type="range"
                min={0}
                max={360}
                step={1}
                value={rotate}
                onChange={(e) => setRotate(Number(e.target.value))}
                className="w-2/3"
              />
            </div>
          </div>
          
          <div className="flex justify-end gap-2 w-full mt-4">
            <Button variant="outline" onClick={() => setIsCropModalOpen(false)}>Cancel</Button>
            <Button onClick={handleCropSave} disabled={isUploading}>
              {isUploading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Upload className="w-4 h-4 mr-2" />}
              Save Photo
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
