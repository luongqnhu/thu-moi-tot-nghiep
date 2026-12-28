
"use strict";

/* ==========================================
   01. KHAI BÁO ELEMENT
========================================== */

const openButton = document.getElementById("openInvitation");
const cover = document.getElementById("cover");
const invitation = document.getElementById("invitation");

let isOpening = false;
let revealObserver = null;


/* ==========================================
   02. SCROLL REVEAL
========================================== */

function initializeScrollReveal() {

    // Hủy observer cũ nếu tồn tại
    if (revealObserver) {
        revealObserver.disconnect();
    }

    const revealElements = document.querySelectorAll(
        ".invitation-section.reveal"
    );

    revealObserver = new IntersectionObserver(

        function (entries, observer) {

            entries.forEach(function (entry) {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    // Chỉ xuất hiện một lần
                    observer.unobserve(entry.target);

                }

            });

        },

        {
            threshold: 0.12,
            rootMargin: "0px 0px -30px 0px"
        }

    );

    revealElements.forEach(function (element) {
        revealObserver.observe(element);
    });

}


/* ==========================================
   03. CHUYỂN SANG TRANG THIỆP HOÀN CHỈNH
========================================== */

function showFullInvitation() {

    // Chuyển trạng thái website
    document.body.classList.add("is-transitioning");

    // Chờ hiệu ứng mờ hoàn tất
    setTimeout(function () {

        // Ẩn màn hình thiệp đóng
        document.body.classList.add("invitation-opened");

        // Xóa trạng thái animation
        document.body.classList.remove("is-unrolling");
        document.body.classList.remove("is-transitioning");

        // Cho phép cuộn trang
        document.body.style.overflow = "";

        // Đưa trang thiệp về đầu trang
        window.scrollTo({
            top: 0,
            behavior: "instant"
        });

        // Khởi tạo hiệu ứng xuất hiện nội dung
        requestAnimationFrame(function () {

            initializeScrollReveal();

        });

    }, 500);

}


/* ==========================================
   04. MỞ CUỘN BẰNG
========================================== */

if (openButton && cover && invitation) {

    openButton.addEventListener("click", function () {

        // Không cho nhấn nhiều lần
        if (isOpening) {
            return;
        }

        isOpening = true;

        // Khóa nút
        openButton.disabled = true;

        // Khóa cuộn trang trong lúc mở
        document.body.style.overflow = "hidden";

        // Bắt đầu animation mở cuộn
        document.body.classList.add("is-unrolling");

        /*
            1500ms: cuộn bằng mở hoàn toàn.
            350ms: giữ trạng thái mở hoàn toàn.
            Sau đó bắt đầu chuyển cảnh.
        */

        setTimeout(function () {

            // Chuyển sang trang thiệp dài
            showFullInvitation();

        }, 1850);

    });

}


/* ==========================================
   05. FORM RSVP DEMO
========================================== */

const rsvpForm = document.getElementById("rsvpForm");

if (rsvpForm) {

    rsvpForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const guestName = document.getElementById("guestName");
        const attendance = document.getElementById("attendance");

        if (!guestName || !attendance) {
            return;
        }

        const name = guestName.value.trim();
        const answer = attendance.value;

        if (!name || !answer) {

            alert("Vui lòng điền đầy đủ thông tin!");

            return;
        }

        alert(
            "Cảm ơn " + name +
            " đã gửi xác nhận!\n" +
            "Phản hồi: " + answer
        );

        rsvpForm.reset();

    });

}


/* ==========================================
   06. GỬI LỜI CHÚC DEMO
========================================== */

const sendMessageButton = document.getElementById("sendMessage");

if (sendMessageButton) {

    sendMessageButton.addEventListener("click", function () {

        const messageInput = document.getElementById("guestMessage");

        if (!messageInput) {
            return;
        }

        const message = messageInput.value.trim();

        if (!message) {

            alert("Bạn hãy nhập lời chúc trước nhé!");

            return;
        }

        alert("Cảm ơn bạn đã gửi lời chúc!");

        messageInput.value = "";

    });

}
