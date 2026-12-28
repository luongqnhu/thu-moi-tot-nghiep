
// 1. MỞ THIỆP VÀ TỰ ĐỘNG CUỘN

const openButton = document.getElementById("openInvitation");
const invitation = document.getElementById("invitation");

openButton.addEventListener("click", function () {

    invitation.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});


// 2. HIỆU ỨNG XUẤT HIỆN KHI CUỘN

const revealElements = document.querySelectorAll(".reveal");

const observer = new IntersectionObserver(
    function (entries) {

        entries.forEach(function (entry) {

            if (entry.isIntersecting) {

                entry.target.classList.add("visible");

            }

        });

    },
    {
        threshold: 0.15
    }
);

revealElements.forEach(function (element) {
    observer.observe(element);
});


// 3. XỬ LÝ FORM RSVP DEMO

const rsvpForm = document.getElementById("rsvpForm");

rsvpForm.addEventListener("submit", function (event) {

    event.preventDefault();

    alert("Cảm ơn bạn đã gửi xác nhận!");

});
