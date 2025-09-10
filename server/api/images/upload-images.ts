import { requireAdminSession } from '~~/server/utils/auth';

export default eventHandler(async (event) => {
  await requireAdminSession(event);
  const blob = hubBlob()
  const images = [
    {
      url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123749582-ICGW1WGMZ7RGHM1FHUBM/IMG_0001.JPG",
      caption: "Tom and Sally Waitt at Dandy Breeze Dairy"
    },
    {
      url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123627573-WPOL1NNSTWBYX3H8T3TR/DSC_8335%2B%282%29.jpeg",
      caption: "Farm and the barn."
    },
    {
      url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123475916-6PYY4VJT2RI9EYLIOEMA/DSC_8398%2B%282%29.jpeg",
      caption: "The barn."
    },
    {
      url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123612176-3DN2Q6IOP9Z34EUQUYTA/DSC_0099.jpg",
      caption: ""
    },
    {
      url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123617058-GHAL3HLJI3DWLOAW9I06/DSC_6080.jpg",
      caption: ""
    },
    {
      url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123627573-WPOL1NNSTWBYX3H8T3TR/DSC_8335+(2).jpeg",
      caption: ""
    },
    {
      url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123749582-ICGW1WGMZ7RGHM1FHUBM/IMG_0001.JPG",
      caption: ""
    },
    {
      url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123630854-DCU8IKUAEQK1ZXXRQLEP/DSC_9584.jpg",
      caption: ""
    },
    {
      url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123749771-7RZJBO02X984ZX435ZLV/IMG_0005.JPG",
      caption: ""
    },
    {
      url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123751659-RUOEQSV5HK91X0AMI7U1/IMG_0010.JPG",
      caption: ""
    },
    {
      url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123750714-6K1YJEOLULNRKZ59SY62/IMG_0020.JPG",
      caption: ""
    },
    {
      url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123751733-AJ31P1FV2ZUDGX2398TH/IMG_0023.JPG",
      caption: ""
    },
    {
      url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123753625-50OU03VEGI9INWD4CYR7/IMG_0026.JPG",
      caption: ""
    },
    {
      url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123753939-EJ45KU6T25MU5C4G9IGJ/IMG_1134.JPG",
      caption: ""
    },
    {
      url: "https://images.squarespace-cdn.com/content/v1/59ff5e99914e6b058fdc070b/1598123897481-JOVLO04RP9F7IJ5ONDG6/DSC_2565n.jpg",
      caption: ""
    }
  ]

  const uploadedImages = await Promise.all(
    images.map(async (image) => {
      const response = await fetch(image.url)
      const arrayBuffer = await response.arrayBuffer()
      const file = new File([arrayBuffer], `image-${Date.now()}.jpg`, { type: 'image/jpeg' })
      await blob.put(file.name, file, {
        prefix: 'gallery',
        customMetadata: {
          caption: image.caption
        }
      })
      return { filename: file.name, caption: image.caption }
    })
  )


  return { message: 'Images uploaded successfully', count: uploadedImages.length }
})