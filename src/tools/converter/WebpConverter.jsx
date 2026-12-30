import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  FiArrowRight,
  FiCheckCircle,
  FiDownload,
  FiImage,
  FiInfo,
  FiRefreshCw,
  FiTrash2,
  FiUploadCloud,
} from 'react-icons/fi'

import ToolPageSEO from '../../components/ToolPageSEO'

function WebpConverter() {
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [convertedUrl, setConvertedUrl] = useState('')
  const [convertedSize, setConvertedSize] = useState(0)

  const [isConverting, setIsConverting] = useState(false)
  const [quality, setQuality] = useState(0.8)
  const [error, setError] = useState('')

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }

      if (convertedUrl) {
        URL.revokeObjectURL(convertedUrl)
      }
    }
  }, [previewUrl, convertedUrl])

  function validateFile(selectedFile) {
    if (!selectedFile) {
      return 'Please select a JPG or PNG image.'
    }

    const supportedTypes = [
      'image/jpeg',
      'image/png',
    ]

    const supportedExtension =
      /\.(jpe?g|png)$/i.test(selectedFile.name)

    if (
      !supportedTypes.includes(selectedFile.type) &&
      !supportedExtension
    ) {
      return 'Please select a JPG, JPEG or PNG image.'
    }

    if (selectedFile.size > 20 * 1024 * 1024) {
      return 'Please select an image smaller than 20 MB.'
    }

    return ''
  }

  function selectFile(selectedFile) {
    if (!selectedFile) return

    const validationError = validateFile(selectedFile)

    if (validationError) {
      setError(validationError)
      return
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }

    if (convertedUrl) {
      URL.revokeObjectURL(convertedUrl)
    }

    setFile(selectedFile)
    setPreviewUrl(URL.createObjectURL(selectedFile))
    setConvertedUrl('')
    setConvertedSize(0)
    setError('')
  }

  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0]

    selectFile(selectedFile)

    event.target.value = ''
  }

  function handleDrop(event) {
    event.preventDefault()

    const droppedFile = event.dataTransfer.files?.[0]

    selectFile(droppedFile)
  }

  function handleDragOver(event) {
    event.preventDefault()
  }

  async function convertToWebp() {
    if (!file || !previewUrl) {
      setError('Please select an image first.')
      return
    }

    setIsConverting(true)
    setConvertedUrl('')
    setConvertedSize(0)
    setError('')

    try {
      const image = new Image()

      image.src = previewUrl

      await new Promise((resolve, reject) => {
        image.onload = resolve
        image.onerror = reject
      })

      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')

      if (!context) {
        throw new Error('Canvas is not supported.')
      }

      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight

      context.imageSmoothingEnabled = true
      context.imageSmoothingQuality = 'high'

      context.drawImage(
        image,
        0,
        0,
        image.naturalWidth,
        image.naturalHeight
      )

      const webpBlob = await new Promise((resolve) => {
        canvas.toBlob(
          resolve,
          'image/webp',
          quality
        )
      })

      if (!webpBlob) {
        throw new Error('Conversion failed.')
      }

      const resultUrl = URL.createObjectURL(webpBlob)

      setConvertedUrl(resultUrl)
      setConvertedSize(webpBlob.size)
    } catch (err) {
      console.error('WebP conversion error:', err)

      setError(
        'Could not convert this image. Please try another image file.'
      )
    } finally {
      setIsConverting(false)
    }
  }

  function handleQualityChange(value) {
    setQuality(value)
    setConvertedUrl('')
    setConvertedSize(0)
    setError('')
  }

  function downloadWebp() {
    if (!convertedUrl) return

    const link = document.createElement('a')

    link.href = convertedUrl
    link.download = 'pixora-converted.webp'

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  function removeFile() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }

    if (convertedUrl) {
      URL.revokeObjectURL(convertedUrl)
    }

    setFile(null)
    setPreviewUrl('')
    setConvertedUrl('')
    setConvertedSize(0)
    setError('')
  }

  function resetConverter() {
    removeFile()
    setQuality(0.8)
    setIsConverting(false)
  }

  function formatFileSize(size) {
    if (!size) {
      return '0 KB'
    }

    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`
    }

    return `${(size / (1024 * 1024)).toFixed(2)} MB`
  }

  const savedPercentage =
    file && convertedSize > 0
      ? Math.max(
          0,
          ((file.size - convertedSize) / file.size) * 100
        )
      : 0

  const qualityOptions = [
    {
      label: 'High',
      value: 0.9,
      description: 'Better visual quality',
    },
    {
      label: 'Medium',
      value: 0.8,
      description: 'Balanced quality and size',
    },
    {
      label: 'Low',
      value: 0.6,
      description: 'Smaller file size',
    },
  ]

  return (
    <>
      <ToolPageSEO
        title="JPG and PNG to WebP Converter"
        description="Convert JPG and PNG images to WebP online for free with Pixora. Choose your preferred quality and download optimized WebP images directly in your browser."
      />

      <section className="px-4 py-14 sm:py-18 lg:py-20">
        <div className="mx-auto max-w-4xl">

          {/* Breadcrumb */}
          <motion.div
            initial={{
              opacity: 0,
              y: 10,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.35,
            }}
            className="mb-6"
          >
            <Link
              to="/tools"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#1D4533] hover:underline"
            >
              <FiArrowRight
                size={15}
                className="rotate-180"
              />

              All Tools
            </Link>
          </motion.div>

          {/* Header */}
          <motion.div
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.5,
              ease: 'easeOut',
            }}
            className="text-center"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1D4533] text-white shadow-sm">
              <FiImage size={27} />
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#1D4533] sm:text-4xl">
              WebP Converter
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
              Convert JPG and PNG images to WebP with adjustable
              quality and a simple browser-based workflow.
            </p>
          </motion.div>

          {/* Main Tool */}
          <motion.div
            initial={{
              opacity: 0,
              y: 25,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.55,
              delay: 0.1,
              ease: 'easeOut',
            }}
            className="mt-10 rounded-2xl border border-[#F9D2BA] bg-white p-5 shadow-sm sm:p-8"
          >

            {/* Upload */}
            {!file && (
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                className="rounded-2xl border-2 border-dashed border-[#1D4533]/30 bg-[#F7EAE0]/50 p-7 text-center transition-colors duration-200 hover:border-[#1D4533]/60 sm:p-10"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#1D4533] shadow-sm">
                  <FiUploadCloud size={28} />
                </div>

                <h2 className="mt-5 text-xl font-semibold text-[#1D4533]">
                  Upload your image
                </h2>

                <p className="mt-2 text-sm leading-6 text-gray-600">
                  Drag and drop a JPG or PNG image here, or choose it
                  from your device.
                </p>

                <label className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1D4533] px-6 py-3 font-medium text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:opacity-90">
                  <FiUploadCloud size={18} />

                  Choose Image

                  <input
                    type="file"
                    accept="image/jpeg,image/png,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                <p className="mt-4 text-xs text-gray-500">
                  JPG, PNG or JPEG · Maximum 20 MB
                </p>
              </div>
            )}

            {/* Error */}
            {error && (
              <motion.div
                initial={{
                  opacity: 0,
                  y: 8,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
              >
                {error}
              </motion.div>
            )}

            {/* Selected Image */}
            {file && !convertedUrl && (
              <motion.div
                initial={{
                  opacity: 0,
                  y: 15,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-[#1D4533]">
                      Selected Image
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      Choose your preferred WebP quality before
                      converting.
                    </p>
                  </div>

                  <span className="w-fit rounded-full bg-[#F7EAE0] px-3 py-1 text-sm font-medium text-[#1D4533]">
                    {formatFileSize(file.size)}
                  </span>
                </div>

                {/* Preview */}
                <div className="mt-5 overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                  <div className="flex min-h-56 items-center justify-center p-4 sm:min-h-72">
                    <img
                      src={previewUrl}
                      alt={`Preview of ${file.name}`}
                      className="max-h-72 max-w-full rounded-lg object-contain"
                    />
                  </div>

                  <div className="flex flex-col gap-3 border-t border-gray-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F7EAE0] text-[#1D4533]">
                        <FiImage size={18} />
                      </div>

                      <div className="min-w-0">
                        <p className="break-words text-sm font-medium text-gray-700">
                          {file.name}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Original size: {formatFileSize(file.size)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={removeFile}
                      className="flex h-9 w-9 shrink-0 items-center justify-center self-end rounded-lg text-gray-500 transition hover:bg-red-50 hover:text-red-600 sm:self-auto"
                      aria-label="Remove selected image"
                    >
                      <FiTrash2 size={17} />
                    </button>
                  </div>
                </div>

                {/* Quality */}
                <div className="mt-6 rounded-xl bg-[#F7EAE0] p-4 sm:p-5">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-semibold text-[#1D4533]">
                        WebP Quality
                      </p>

                      <p className="mt-1 text-xs text-gray-600">
                        Choose the balance between image quality and
                        output file size.
                      </p>
                    </div>

                    <span className="w-fit rounded-full bg-white px-3 py-1 text-sm font-semibold text-[#1D4533] shadow-sm">
                      {Math.round(quality * 100)}%
                    </span>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    {qualityOptions.map((option) => (
                      <button
                        key={option.label}
                        type="button"
                        onClick={() =>
                          handleQualityChange(option.value)
                        }
                        className={`rounded-xl border p-4 text-left transition ${
                          quality === option.value
                            ? 'border-[#1D4533] bg-white text-[#1D4533] shadow-sm'
                            : 'border-gray-200 bg-white text-gray-700 hover:border-[#1D4533]/40 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-semibold">
                            {option.label}
                          </span>

                          {quality === option.value && (
                            <FiCheckCircle size={18} />
                          )}
                        </div>

                        <p className="mt-1 text-xs leading-5 text-gray-500">
                          {option.description}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Convert Button */}
                <motion.button
                  type="button"
                  onClick={convertToWebp}
                  disabled={isConverting}
                  whileHover={
                    !isConverting
                      ? { y: -2 }
                      : {}
                  }
                  whileTap={
                    !isConverting
                      ? { scale: 0.98 }
                      : {}
                  }
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#1D4533] px-6 py-3.5 font-medium text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isConverting ? (
                    <>
                      <motion.span
                        animate={{
                          rotate: 360,
                        }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          ease: 'linear',
                        }}
                      >
                        <FiRefreshCw size={18} />
                      </motion.span>

                      Converting to WebP...
                    </>
                  ) : (
                    <>
                      <FiRefreshCw size={18} />
                      Convert to WebP
                    </>
                  )}
                </motion.button>

                {isConverting && (
                  <p className="mt-4 text-center text-sm text-gray-500">
                    Please wait while your image is being converted.
                  </p>
                )}
              </motion.div>
            )}

            {/* Success */}
            {convertedUrl && (
              <motion.div
                initial={{
                  opacity: 0,
                  scale: 0.98,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                }}
                transition={{
                  duration: 0.4,
                }}
                className="py-4 text-center sm:py-6"
              >
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#1D4533] text-white shadow-sm">
                  <FiCheckCircle size={30} />
                </div>

                <h2 className="mt-5 text-2xl font-bold text-[#1D4533]">
                  WebP Conversion Successful
                </h2>

                <p className="mx-auto mt-2 max-w-lg leading-7 text-gray-600">
                  Your WebP image is ready to download.
                </p>

                {/* Stats */}
                <div className="mx-auto mt-7 grid max-w-xl gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-[#F7EAE0] p-4">
                    <p className="text-xs text-gray-500">
                      Original
                    </p>

                    <p className="mt-1 font-semibold text-[#1D4533]">
                      {formatFileSize(file?.size)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#F7EAE0] p-4">
                    <p className="text-xs text-gray-500">
                      WebP Size
                    </p>

                    <p className="mt-1 font-semibold text-[#1D4533]">
                      {formatFileSize(convertedSize)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#F7EAE0] p-4">
                    <p className="text-xs text-gray-500">
                      Size Change
                    </p>

                    <p className="mt-1 font-semibold text-[#1D4533]">
                      {savedPercentage > 0
                        ? `${savedPercentage.toFixed(1)}% smaller`
                        : 'No reduction'}
                    </p>
                  </div>
                </div>

                {/* Result Preview */}
                <div className="mt-7 overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                  <div className="flex min-h-56 items-center justify-center p-4 sm:min-h-72">
                    <img
                      src={convertedUrl}
                      alt="Converted WebP preview"
                      className="max-h-72 max-w-full rounded-lg object-contain"
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
                  <motion.button
                    type="button"
                    onClick={downloadWebp}
                    whileHover={{
                      y: -2,
                    }}
                    whileTap={{
                      scale: 0.98,
                    }}
                    className="flex items-center justify-center gap-2 rounded-lg bg-[#1D4533] px-6 py-3 font-medium text-white shadow-sm transition hover:opacity-90"
                  >
                    <FiDownload size={18} />
                    Download WebP
                  </motion.button>

                  <button
                    type="button"
                    onClick={resetConverter}
                    className="flex items-center justify-center gap-2 rounded-lg border border-[#1D4533] px-6 py-3 font-medium text-[#1D4533] transition hover:bg-gray-50"
                  >
                    <FiRefreshCw size={18} />
                    Convert Another Image
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* SEO Content */}
          <motion.section
            initial={{
              opacity: 0,
              y: 20,
            }}
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{
              once: true,
              amount: 0.15,
            }}
            transition={{
              duration: 0.5,
            }}
            className="mt-12 rounded-2xl border border-[#F9D2BA] bg-white p-6 shadow-sm sm:p-8"
          >
            <h2 className="text-2xl font-bold text-[#1D4533]">
              Convert Images to WebP Online
            </h2>

            <p className="mt-4 leading-7 text-gray-600">
              Pixora's WebP converter lets you convert JPG and PNG
              images into WebP files directly in your browser. Choose
              a quality level that matches your needs and download the
              converted image when processing is complete.
            </p>

            <h3 className="mt-8 text-xl font-semibold text-[#1D4533]">
              How to Convert an Image to WebP
            </h3>

            <ol className="mt-4 space-y-3 text-gray-600">
              <li>
                <span className="font-semibold text-[#1D4533]">
                  1.
                </span>{' '}
                Upload a JPG or PNG image.
              </li>

              <li>
                <span className="font-semibold text-[#1D4533]">
                  2.
                </span>{' '}
                Select High, Medium or Low quality.
              </li>

              <li>
                <span className="font-semibold text-[#1D4533]">
                  3.
                </span>{' '}
                Click Convert to WebP.
              </li>

              <li>
                <span className="font-semibold text-[#1D4533]">
                  4.
                </span>{' '}
                Download your converted WebP image.
              </li>
            </ol>

            <h3 className="mt-8 text-xl font-semibold text-[#1D4533]">
              Why Use WebP Images?
            </h3>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-xl bg-[#F7EAE0] p-4">
                <FiCheckCircle
                  className="mt-0.5 shrink-0 text-[#1D4533]"
                  size={18}
                />

                <p className="text-sm leading-6 text-gray-700">
                  Create modern WebP versions of JPG and PNG images.
                </p>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-[#F7EAE0] p-4">
                <FiCheckCircle
                  className="mt-0.5 shrink-0 text-[#1D4533]"
                  size={18}
                />

                <p className="text-sm leading-6 text-gray-700">
                  Choose a quality level for different file-size needs.
                </p>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-[#F7EAE0] p-4">
                <FiCheckCircle
                  className="mt-0.5 shrink-0 text-[#1D4533]"
                  size={18}
                />

                <p className="text-sm leading-6 text-gray-700">
                  Compare the original and converted file sizes.
                </p>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-[#F7EAE0] p-4">
                <FiCheckCircle
                  className="mt-0.5 shrink-0 text-[#1D4533]"
                  size={18}
                />

                <p className="text-sm leading-6 text-gray-700">
                  Convert images directly in your browser.
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#F9D2BA] bg-[#F7EAE0]/60 p-4">
              <FiInfo
                className="mt-0.5 shrink-0 text-[#1D4533]"
                size={18}
              />

              <p className="text-sm leading-6 text-gray-700">
                WebP conversion results vary depending on the original
                image, format, dimensions and selected quality level.
                A WebP file is not guaranteed to be smaller than the
                original image.
              </p>
            </div>
          </motion.section>

          {/* Related Tools */}
          <motion.section
            initial={{
              opacity: 0,
              y: 20,
            }}
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{
              once: true,
              amount: 0.15,
            }}
            transition={{
              duration: 0.5,
            }}
            className="mt-12"
          >
            <div className="text-center">
              <h2 className="text-2xl font-bold text-[#1D4533]">
                More Image Tools
              </h2>

              <p className="mt-2 text-gray-600">
                Try more useful image tools from Pixora.
              </p>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">

              <Link
                to="/tools/image-compressor"
                className="group rounded-xl border border-[#F9D2BA] bg-white p-5 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <FiImage
                  className="mx-auto text-[#1D4533]"
                  size={24}
                />

                <h3 className="mt-3 font-semibold text-[#1D4533]">
                  Image Compressor
                </h3>

                <p className="mt-1 text-sm text-gray-600">
                  Reduce image file size while keeping useful quality.
                </p>

                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#1D4533]">
                  Open Tool

                  <FiArrowRight
                    size={15}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              </Link>

              <Link
                to="/tools/image-resizer"
                className="group rounded-xl border border-[#F9D2BA] bg-white p-5 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <FiImage
                  className="mx-auto text-[#1D4533]"
                  size={24}
                />

                <h3 className="mt-3 font-semibold text-[#1D4533]">
                  Image Resizer
                </h3>

                <p className="mt-1 text-sm text-gray-600">
                  Resize images to your preferred dimensions.
                </p>

                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#1D4533]">
                  Open Tool

                  <FiArrowRight
                    size={15}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              </Link>

              <Link
                to="/tools/jpg-to-png"
                className="group rounded-xl border border-[#F9D2BA] bg-white p-5 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <FiImage
                  className="mx-auto text-[#1D4533]"
                  size={24}
                />

                <h3 className="mt-3 font-semibold text-[#1D4533]">
                  JPG to PNG
                </h3>

                <p className="mt-1 text-sm text-gray-600">
                  Convert JPG images to PNG format.
                </p>

                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#1D4533]">
                  Open Tool

                  <FiArrowRight
                    size={15}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              </Link>

            </div>
          </motion.section>

        </div>
      </section>
    </>
  )
}

export default WebpConverter