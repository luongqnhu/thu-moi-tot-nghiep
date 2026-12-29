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
    document.body.classList.remove("cover-opening");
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
        document.body.classList.add("cover-opening");

        // Scroll and ribbon release first; independent page 2 enters afterwards.
        window.setTimeout(showFullInvitation, 1050);
    });
}

const rsvpForm = document.getElementById("rsvpForm");
if (rsvpForm) {
    rsvpForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const guestName = document.getElementById("guestName");
        const attendance = document.getElementById("attendance");
        if (!guestName || !attendance) return;

        const name = guestName.value.trim();
        const answer = attendance.value;
        if (!name || !answer) {
            alert("Vui lòng điền đầy đủ thông tin!");
            return;
        }

        alert("Cảm ơn " + name + " đã gửi xác nhận!\nPhản hồi: " + answer);
        rsvpForm.reset();
    });
}

const sendMessageButton = document.getElementById("sendMessage");
if (sendMessageButton) {
    sendMessageButton.addEventListener("click", () => {
        const messageInput = document.getElementById("guestMessage");
        if (!messageInput) return;

        const message = messageInput.value.trim();
        if (!message) {
            alert("Bạn hãy nhập lời chúc trước nhé!");
            return;
        }

        alert("Cảm ơn bạn đã gửi lời chúc!");
        messageInput.value = "";
    });
}
