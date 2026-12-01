const lightbox = document.createElement("dialog");
lightbox.className = "image-lightbox";
lightbox.setAttribute("aria-labelledby", "image-lightbox-caption");
lightbox.setAttribute("aria-describedby", "image-lightbox-scroll-hint");
lightbox.innerHTML = `
  <button class="image-lightbox__close" type="button" aria-label="Close enlarged image" autofocus>
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M6 6l12 12M18 6 6 18"></path>
    </svg>
  </button>
  <div class="image-lightbox__scroll">
    <figure>
      <img class="image-lightbox__image" alt="">
      <figcaption class="image-lightbox__caption" id="image-lightbox-caption"></figcaption>
      <p class="image-lightbox__scroll-hint" id="image-lightbox-scroll-hint">For oversized images: Hold Shift while using the scroll wheel to scroll horizontally.</p>
    </figure>
  </div>
`;
document.body.append(lightbox);

const lightboxImage = lightbox.querySelector(".image-lightbox__image");
const lightboxCaption = lightbox.querySelector(".image-lightbox__caption");
const lightboxCleanupDelay = 240;
let imageCleanupTimeout;

function openLightbox(src, alt, caption) {
  window.clearTimeout(imageCleanupTimeout);
  imageCleanupTimeout = undefined;
  lightboxImage.src = src;
  lightboxImage.alt = alt;
  lightboxCaption.textContent = caption;
  lightbox.showModal();
}

document.querySelectorAll("main .hero__image img, main .project img").forEach((image) => {
  image.classList.add("image-lightbox__trigger");
  image.tabIndex = 0;
  image.setAttribute("role", "button");
  image.setAttribute("aria-label", `View larger image: ${image.alt}`);

  const caption = image.closest("figure")?.querySelector("figcaption")?.textContent.trim() || image.alt;
  image.addEventListener("click", () => openLightbox(image.currentSrc || image.src, image.alt, caption));
  image.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openLightbox(image.currentSrc || image.src, image.alt, caption);
    }
  });
});

const businessCardLink = document.querySelector("[data-business-card]");
if (businessCardLink) {
  const businessCardStorageKey = "cnc-business-card-downloaded";
  let downloadAlreadyTriggered = false;

  try {
    downloadAlreadyTriggered = localStorage.getItem(businessCardStorageKey) === "true";
  } catch (error) {
    console.error("Unable to check whether the business card was previously downloaded.", error);
  }

  businessCardLink.addEventListener("click", (event) => {
    event.preventDefault();

    if (!downloadAlreadyTriggered) {
      downloadAlreadyTriggered = true;
      const downloadLink = document.createElement("a");
      downloadLink.href = businessCardLink.href;
      downloadLink.download = businessCardLink.download;
      document.body.append(downloadLink);
      downloadLink.click();
      downloadLink.remove();

      try {
        localStorage.setItem(businessCardStorageKey, "true");
      } catch (error) {
        console.error("Unable to save the business card download status.", error);
      }
    }

    openLightbox(
      businessCardLink.href,
      "CNC Welding & Fabrication business card",
      "CNC Welding & Fabrication business card"
    );
  });
}

lightbox.querySelector(".image-lightbox__close").addEventListener("click", () => {
  lightbox.close();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && lightbox.open) {
    event.preventDefault();
    lightbox.close();
  }
});

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    lightbox.close();
  }
});

lightbox.addEventListener("close", () => {
  imageCleanupTimeout = window.setTimeout(() => {
    if (!lightbox.open) {
      lightboxImage.removeAttribute("src");
    }
    imageCleanupTimeout = undefined;
  }, lightboxCleanupDelay);
});
