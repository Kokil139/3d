/**
 * One-off asset pipeline for the bean-to-cup storyboard stills.
 *
 * The source files in public/frames are PNGs that were given a .webp
 * extension, weigh ~1.3 MB each (12.8 MB for the set), and carry a burned-in
 * "FRAME 00X / caption" label in the top-left that does not belong on the
 * finished site. This script crops that label band off, resizes, and writes
 * genuine WebP.
 *
 * Run with: npm run assets
 */
import { readdir, mkdir, stat } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"

const SOURCE_DIR = path.resolve("public/frames")
const OUTPUT_DIR = path.resolve("public/journey")

/** Fraction of the image height occupied by the burned-in label band. */
const LABEL_BAND = 0.17
/** Widest the image is ever displayed, at 2x for retina. */
const TARGET_WIDTH = 1200
const QUALITY = 80

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true })

  let entries
  try {
    entries = await readdir(SOURCE_DIR)
  } catch (error) {
    if (error.code !== "ENOENT") throw error
    console.error(
      [
        `No source images found: ${SOURCE_DIR} does not exist.`,
        `Put the original stills there, or recover them with:`,
        `  git checkout f96c147 -- public/frames`,
      ].join("\n")
    )
    process.exitCode = 1
    return
  }

  const files = entries
    .filter((file) => /\.(webp|png|jpe?g)$/i.test(file))
    .sort()

  if (files.length === 0) {
    console.error(`No source images found in ${SOURCE_DIR}`)
    process.exitCode = 1
    return
  }

  let sourceBytes = 0
  let outputBytes = 0

  for (const [index, file] of files.entries()) {
    const inputPath = path.join(SOURCE_DIR, file)
    const outputName = `journey-${String(index + 1).padStart(2, "0")}.webp`
    const outputPath = path.join(OUTPUT_DIR, outputName)

    const image = sharp(inputPath)
    const { width, height } = await image.metadata()

    const cropTop = Math.round(height * LABEL_BAND)

    const info = await image
      .extract({
        left: 0,
        top: cropTop,
        width,
        height: height - cropTop,
      })
      .resize({ width: TARGET_WIDTH, withoutEnlargement: true })
      .webp({ quality: QUALITY, effort: 6 })
      .toFile(outputPath)

    const before = (await stat(inputPath)).size
    sourceBytes += before
    outputBytes += info.size

    console.log(
      `${file} → ${outputName}  ${width}x${height} → ${info.width}x${info.height}  ` +
        `${(before / 1024).toFixed(0)}KB → ${(info.size / 1024).toFixed(0)}KB`
    )
  }

  console.log(
    `\nTotal: ${(sourceBytes / 1024 / 1024).toFixed(2)}MB → ` +
      `${(outputBytes / 1024 / 1024).toFixed(2)}MB ` +
      `(${(100 - (outputBytes / sourceBytes) * 100).toFixed(1)}% smaller)`
  )
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
