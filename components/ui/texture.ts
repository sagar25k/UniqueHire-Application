import * as THREE from "three"

/** Loads a picture for 3D use. Works in a worker too, where there are no image elements. `url` has to be complete there. */
export async function loadTexture(url: string) {
  const picture = await new THREE.ImageBitmapLoader().setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none" }).loadAsync(url)
  const texture = new THREE.Texture(picture)
  texture.flipY = false // already done while loading
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}
