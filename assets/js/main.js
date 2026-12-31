"use strict";

const openButton = document.getElementById("openInvitation");
const cover = document.getElementById("cover");
const openedInvitation = document.getElementById("openedInvitation");
const invitation = document.getElementById("invitation");

let isOpening = false;
let revealObserver = null;

function initializeScrollReveal() {
    if (revealObserver) revealObserver.disconnect();

    const revealElements = document.querySelectorAll(".invitation-section.reveal");

    if (!("IntersectionObserver" in window)) {
        revealElements.forEach((element) => element.classList.add("visible"));
        return;
    }

    revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });

    revealElements.forEach((element) => revealObserver.observe(element));
}

function revealOpenedPage() {
    if (!openedInvitation) return;

    const pieces = openedInvitation.querySelectorAll(".reveal-piece");
    pieces.forEach((piece, index) => {
        const delayValue = piece.style.getPropertyValue("--piece-delay").trim();
        const delay = delayValue.endsWith("ms") ? Number.parseFloat(delayValue) : index * 140;
        window.setTimeout(() => piece.classList.add("is-visible"), Number.isFinite(delay) ? delay : 0);
    });
}

function showFullInvitation() {
    document.body.classList.add("invitation-opened");
    document.body.classList.remove("cover-opening", "cover-rising", "cover-fading");
    document.body.style.overflow = "";

    if (openedInvitation) openedInvitation.setAttribute("aria-hidden", "false");

    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    requestAnimationFrame(() => {
        revealOpenedPage();
        initializeScrollReveal();
    });
}

if (openButton && cover && openedInvitation && invitation) {
    openButton.addEventListener("click", () => {
        if (isOpening) return;

        isOpening = true;
        openButton.disabled = true;
        document.body.style.overflow = "hidden";

        // Bắt đầu tháo ruy băng và mở rộng giấy cùng một thời điểm.
        // Không chờ 1,1 giây ở trạng thái thiệp đóng như phiên bản trước.
        document.body.classList.add("cover-opening", "cover-rising");

        // Khi giấy gần mở hết, làm mờ bìa để chuyển cảnh liền mạch.
        window.setTimeout(() => {
            document.body.classList.add("cover-fading");
        }, 720);

        // Chuyển sang thiệp hoàn chỉnh sau khi hiệu ứng mở cuộn kết thúc.
        window.setTimeout(showFullInvitation, 1220);
    });
}

const rsvpForm = document.getElementById("rsvpForm");
if (rsvpForm) {
    const attendanceInput = document.getElementById("attendance");
    const attendanceButtons = Array.from(rsvpForm.querySelectorAll("[data-attendance]"));
    const guestCountInput = document.getElementById("guestCount");
    const arrivalTimeInput = document.getElementById("arrivalTime");
    const status = document.getElementById("rsvpStatus");
    const submitButton = rsvpForm.querySelector(".rsvp-submit");

    // Dán URL Web App của Google Apps Script vào hằng số này sau khi triển khai.
    const GOOGLE_SHEETS_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwjZAaGEuAdWSAMAi6qAFC601fw1W-fK_pcmp3oafVHjnkYHgFQ0w_8ZyyDskrSIZHhow/exec";

    attendanceButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const selected = button.dataset.attendance;
            attendanceInput.value = selected;
            attendanceButtons.forEach((item) => {
                const isSelected = item === button;
                item.classList.toggle("is-selected", isSelected);
                item.setAttribute("aria-pressed", String(isSelected));
            });

            if (selected === "Không tham dự") {
                guestCountInput.value = "0";
                guestCountInput.disabled = true;
            } else {
                guestCountInput.disabled = false;
                if (Number(guestCountInput.value) < 1) guestCountInput.value = "1";
            }
        });
    });

    rsvpForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const guestName = document.getElementById("guestName").value.trim();
        const attendance = attendanceInput.value;
        const guestCount = attendance === "Không tham dự" ? 0 : Number(guestCountInput.value);

        if (!guestName || !attendance) {
            status.textContent = "Vui lòng nhập tên và chọn câu trả lời tham dự.";
            return;
        }
        if (attendance !== "Không tham dự" && (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 20)) {
            status.textContent = "Số người tham dự phải từ 1 đến 20.";
            guestCountInput.focus();
            return;
        }
        if (GOOGLE_SHEETS_WEB_APP_URL === "PASTE_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE") {
            status.textContent = "Giao diện đã sẵn sàng. Cần dán URL Google Apps Script để lưu dữ liệu.";
            return;
        }

        submitButton.disabled = true;
        status.textContent = "Đang gửi xác nhận...";
        const arrivalTime = attendance === "Không tham dự"
            ? ""
            : (arrivalTimeInput ? arrivalTimeInput.value.trim() : "");

        if (attendance !== "Không tham dự" && !arrivalTime) {
            status.textContent = "Vui lòng chọn khung giờ dự kiến tham dự.";
            arrivalTimeInput.focus();
            submitButton.disabled = false;
            return;
        }

        const payload = new URLSearchParams({
            name: guestName,
            attendance,
            guestCount: String(guestCount),
            arrivalTime: arrivalTime,
            page: window.location.href
        });

        try {
            // no-cors avoids a browser preflight; Apps Script receives the form body.
            await fetch(GOOGLE_SHEETS_WEB_APP_URL, {
                method: "POST",
                mode: "no-cors",
                body: payload
            });
            status.textContent = "Đã gửi xác nhận. Cảm ơn bạn!";
            rsvpForm.reset();
            attendanceInput.value = "";
            attendanceButtons.forEach((item) => {
                item.classList.remove("is-selected");
                item.setAttribute("aria-pressed", "false");
            });
            guestCountInput.disabled = false;
            guestCountInput.value = "1";
        } catch (error) {
            status.textContent = "Chưa gửi được. Vui lòng kiểm tra kết nối và thử lại.";
        } finally {
            submitButton.disabled = false;
        }
    });
}

const sendMessageButton = document.getElementById("sendMessage");

if (sendMessageButton) {
    const messageInput = document.getElementById("guestMessage");

    // Dùng cùng URL Web App với chức năng RSVP.
    const GOOGLE_SHEETS_WEB_APP_URL =
        "https://script.google.com/macros/s/AKfycbwjZAaGEuAdWSAMAi6qAFC601fw1W-fK_pcmp3oafVHjnkYHgFQ0w_8ZyyDskrSIZHhow/exec";

    sendMessageButton.addEventListener("click", async () => {
        if (!messageInput) return;

        const message = messageInput.value.trim();

        if (!message) {
            alert("Bạn hãy nhập lời chúc trước nhé!");
            messageInput.focus();
            return;
        }

        if (message.length > 2000) {
            alert("Lời chúc không được vượt quá 2000 ký tự.");
            messageInput.focus();
            return;
        }

        sendMessageButton.disabled = true;
        sendMessageButton.textContent = "ĐANG GỬI...";

        const payload = new URLSearchParams({
            type: "guestbook",
            message: message,
            page: window.location.href
        });

        try {
            await fetch(GOOGLE_SHEETS_WEB_APP_URL, {
                method: "POST",
                mode: "no-cors",
                body: payload
            });

            

            messageInput.value = "";

        } catch (error) {
            alert("Chưa gửi được lời chúc. Vui lòng thử lại.");
            console.error("Guestbook error:", error);

        } finally {
            sendMessageButton.disabled = false;
            sendMessageButton.textContent = "GỬI LỜI CHÚC";
        }
    });
}


// PHOTO GALLERY — mở ảnh lớn, chuyển ảnh bằng nút / bàn phím / vuốt
(function initializePhotoGallery() {
    const gallery = document.getElementById("photoGallery");
    if (!gallery) return;

    const photos = Array.from(gallery.querySelectorAll("img"));
    if (!photos.length) return;

    const lightbox = document.createElement("div");
    lightbox.className = "gallery-lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "Xem ảnh kỷ niệm");
    lightbox.innerHTML = `
        <button class="gallery-lightbox__close" type="button" aria-label="Đóng">×</button>
        <button class="gallery-lightbox__prev" type="button" aria-label="Ảnh trước">‹</button>
        <img class="gallery-lightbox__image" alt="">
        <button class="gallery-lightbox__next" type="button" aria-label="Ảnh tiếp theo">›</button>
        <div class="gallery-lightbox__counter" aria-live="polite"></div>
    `;
    document.body.appendChild(lightbox);

    const largeImage = lightbox.querySelector(".gallery-lightbox__image");
    const counter = lightbox.querySelector(".gallery-lightbox__counter");
    const closeButton = lightbox.querySelector(".gallery-lightbox__close");
    let currentIndex = 0;
    let touchStartX = 0;

    function showPhoto(index) {
        currentIndex = (index + photos.length) % photos.length;
        const photo = photos[currentIndex];
        largeImage.src = photo.currentSrc || photo.src;
        largeImage.alt = photo.alt || `Ảnh kỷ niệm ${currentIndex + 1}`;
        counter.textContent = `${currentIndex + 1} / ${photos.length}`;
    }

    function openPhoto(index) {
        showPhoto(index);
        lightbox.classList.add("is-open");
        document.body.style.overflow = "hidden";
        closeButton.focus();
    }

    function closePhoto() {
        lightbox.classList.remove("is-open");
        document.body.style.overflow = "";
    }

    photos.forEach((photo, index) => {
        photo.tabIndex = 0;
        photo.setAttribute("role", "button");
        photo.setAttribute("aria-label", `Mở ảnh ${index + 1}: ${photo.alt}`);
        photo.addEventListener("click", () => openPhoto(index));
        photo.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openPhoto(index);
            }
        });
    });

    closeButton.addEventListener("click", closePhoto);
    lightbox.querySelector(".gallery-lightbox__prev").addEventListener("click", () => showPhoto(currentIndex - 1));
    lightbox.querySelector(".gallery-lightbox__next").addEventListener("click", () => showPhoto(currentIndex + 1));
    lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) closePhoto();
    });
    document.addEventListener("keydown", (event) => {
        if (!lightbox.classList.contains("is-open")) return;
        if (event.key === "Escape") closePhoto();
        if (event.key === "ArrowLeft") showPhoto(currentIndex - 1);
        if (event.key === "ArrowRight") showPhoto(currentIndex + 1);
    });
    lightbox.addEventListener("touchstart", (event) => {
        touchStartX = event.changedTouches[0].screenX;
    }, { passive: true });
    lightbox.addEventListener("touchend", (event) => {
        const deltaX = event.changedTouches[0].screenX - touchStartX;
        if (Math.abs(deltaX) > 45) showPhoto(currentIndex + (deltaX < 0 ? 1 : -1));
    }, { passive: true });
})();
