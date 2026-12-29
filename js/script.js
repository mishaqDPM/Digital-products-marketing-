//----clouflar test----------
// ==========================
// Smooth Scroll (Only # Links)
// ==========================
document.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", function (e) {
    const href = this.getAttribute("href");

    if (href && href.startsWith("#")) {
      e.preventDefault();

      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({
          behavior: "smooth"
        });
      }
    }
  });
});

// ==========================
// Header Shadow
// ==========================
const header = document.querySelector("header");

if (header) {
  window.addEventListener("scroll", () => {
    header.style.boxShadow =
      window.scrollY > 50
        ? "0 5px 20px rgba(0,0,0,.4)"
        : "none";
  });
}

// ==========================
// Scroll Animation
// ==========================
const cards = document.querySelectorAll(
  ".card, .portfolio-item, .testimonial, .faq-box"
);

function showCards() {
  cards.forEach(card => {
    if (card.getBoundingClientRect().top < window.innerHeight - 100) {
      card.classList.add("show");
    }
  });
}

window.addEventListener("scroll", showCards);
showCards();

// ==========================
// Scroll To Top Button
// ==========================
const topBtn = document.createElement("button");
topBtn.innerHTML = "↑";
topBtn.className = "top-btn";
topBtn.style.display = "none";

document.body.appendChild(topBtn);

window.addEventListener("scroll", () => {
  topBtn.style.display = window.scrollY > 300 ? "block" : "none";
});

topBtn.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});

// ==========================
// FAQ Toggle
// ==========================
document.querySelectorAll(".faq-box h3").forEach(question => {
  question.addEventListener("click", () => {
    const answer = question.nextElementSibling;

    if (answer) {
      answer.style.display =
        answer.style.display === "block"
          ? "none"
          : "block";
    }
  });
});

// ==========================
// Loader
// ==========================
window.addEventListener("load", () => {
  const loader = document.getElementById("loader");
  if (loader) {
    loader.style.display = "none";
  }
});

// ==========================
// Theme Toggle
// ==========================
const themeToggle = document.getElementById("theme-toggle");

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");
  });
}

// ==========================
// Counter
// ==========================
document.querySelectorAll(".counter").forEach(counter => {

  const update = () => {
    const target = +counter.dataset.target;
    const count = +counter.innerText;

    const increment = Math.ceil(target / 100);

    if (count < target) {
      counter.innerText = count + increment;
      setTimeout(update, 20);
    } else {
      counter.innerText = target;
    }
  };

  update();
});

// ==========================
// Portfolio Filter
// ==========================
const filterButtons = document.querySelectorAll(".filter-btn");
const portfolioItems = document.querySelectorAll(".portfolio-item");

filterButtons.forEach(button => {
  button.addEventListener("click", () => {

    filterButtons.forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");

    const filter = button.dataset.filter;

    portfolioItems.forEach(item => {
      item.style.display =
        filter === "all" || item.classList.contains(filter)
          ? "block"
          : "none";
    });

  });
});
// ==========================
// Mobile Menu Toggle
// ==========================
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {

  menuToggle.addEventListener("click", function () {
    navLinks.classList.toggle("active");

    if (navLinks.classList.contains("active")) {
      menuToggle.innerHTML = "✕";
    } else {
      menuToggle.innerHTML = "☰";
    }
  });

  document.querySelectorAll("#navLinks a").forEach(function(link) {
    link.addEventListener("click", function() {
      navLinks.classList.remove("active");
      menuToggle.innerHTML = "☰";
    });
  });

}


// Contact & Index Form Submit

const WEB3FORMS_ACCESS_KEY = "e1cb087c-1bf0-43d7-9d7c-81dbfe2e3ac5";

document.querySelectorAll(".leadForm").forEach(form => {

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const data = Object.fromEntries(
      new FormData(form).entries()
    );

    const submitButton = form.querySelector(
      'button[type="submit"]'
    );

    if (submitButton) {
      submitButton.disabled = true;
    }

    try {

      // STEP 1: Save lead in Cloudflare D1

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Lead submission failed."
        );
      }
// STEP 1.5: Track successful lead in Meta Pixel
if (typeof window.fbq === "function") {
  window.fbq("track", "Lead");
  console.log("Meta Pixel Lead event fired.");
}
      // STEP 2: Send email through Web3Forms

      let emailSent = false;

      try {

        const emailResponse = await fetch(
          "https://api.web3forms.com/submit",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Accept": "application/json"
            },
            body: JSON.stringify({
              access_key: WEB3FORMS_ACCESS_KEY,
              subject: form.id === "freeAuditForm"
  ? "New Free Audit Request - DPM"
  : "New Lead Received - Digital Products Marketing",
              from_name: "Digital Products Marketing",
              ...data
            })
          }
        );

        const emailResult = await emailResponse.json();

        emailSent =
          emailResponse.ok &&
          emailResult.success === true;

        console.log("WEB3 HTTP STATUS:", emailResponse.status);
console.log(
  "WEB3 FULL RESPONSE:",
  JSON.stringify(emailResult, null, 2)
);
if (!emailSent) {
  console.error("Web3Forms Error:", emailResult);
}

      } catch (emailError) {
        console.error(
          "Email Notification Error:",
          emailError
        );
      }

      // STEP 3: Show submission status

      if (emailSent) {

        alert(
          "✅ Thank you! Your request has been submitted successfully. Email notification sent."
        );

      } else {

        alert(
          "✅ Your lead has been saved successfully in our database.\n⚠️ Email notification failed."
        );

      }

      form.reset();

    } catch (error) {

      alert("❌ " + error.message);
      console.error(error);

    } finally {

      if (submitButton) {
        submitButton.disabled = false;
      }

    }

  });

});
