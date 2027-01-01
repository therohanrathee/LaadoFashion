import 'server-only'
import sharp from 'sharp'

import { createClient } from '@supabase/supabase-js'

export async function uploadImage(file: File) {
  try {
    if (
      !['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type) ||
      file.size > 4 * 1024 * 1024
    )
      return { error: 'Choose a JPG, PNG, AVIF or WebP up to 4 MB.' }
    const buffer = Buffer.from(await file.arrayBuffer())

    // Generate unique filename
    const uniqueId = Date.now() + '-' + Math.round(Math.random() * 1e9)
    const filename = `upload-${uniqueId}.webp`

    // Process image with sharp
    const processedBuffer = await sharp(buffer, { limitInputPixels: 48000000 })
      .rotate()
      .resize({ width: 800, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer()

    // Initialize Supabase admin client
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
    )

    // Upload to Supabase Storage 'catalog' bucket
    const { error } = await supabase.storage.from('catalog').upload(filename, processedBuffer, {
      contentType: 'image/webp',
      upsert: false,
    })

    if (error) {
      console.error('Supabase Storage Error:', error)
      return { error: 'Failed to save image to cloud storage.' }
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage.from('catalog').getPublicUrl(filename)

    return { url: publicUrlData.publicUrl }
  } catch (error) {
    console.error('Image upload failed:', error)
    return { error: 'Failed to process and upload image.' }
  }
}
