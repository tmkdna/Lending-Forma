"use strict";

// Мобильное меню
const menuButton = document.querySelector(".menu-button");
const menu = document.querySelector("#navigation");

function setMenu(open) {
  menu.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", open);
  menuButton.textContent = open ? "Закрыть" : "Меню";
}

menuButton.addEventListener("click", () => {
  setMenu(!menu.classList.contains("is-open"));
});

document.addEventListener("click", (event) => {
  if (!menuButton.contains(event.target) && menu.classList.contains("is-open")) {
    setMenu(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.classList.contains("is-open")) {
    setMenu(false);
    menuButton.focus();
  }
});

window.matchMedia("(max-width: 999px)").addEventListener("change", () => {
  setMenu(false);
});

// Фильтрация работ
const filters = document.querySelectorAll("[data-filter]");
const cards = document.querySelectorAll("[data-category]");

filters.forEach((filter) => {
  filter.addEventListener("click", () => {
    const category = filter.dataset.filter;

    filters.forEach((button) => {
      button.classList.toggle("is-active", button === filter);
      button.setAttribute("aria-pressed", button === filter);
    });

    cards.forEach((card) => {
      card.hidden = category !== "all" && card.dataset.category !== category;
    });
  });
});

// FAQ. Повторный клик закрывает ответ.
const questions = document.querySelectorAll(".accordion-button");

questions.forEach((question) => {
  question.addEventListener("click", () => {
    questions.forEach((button) => {
      const answer = document.getElementById(button.getAttribute("aria-controls"));
      const open = button === question && answer.hidden;

      answer.hidden = !open;
      button.setAttribute("aria-expanded", open);
      button.closest(".accordion-item").classList.toggle("is-open", open);
    });
  });
});

const statusText = document.querySelector("[data-js-status]");
statusText.textContent = "JavaScript подключён";
statusText.classList.add("status-ready");

// Слайдер услуг
const slides = document.querySelectorAll(".slides article");
const arrows = document.querySelectorAll(".arrow");
let current = 0;

function showSlide(index) {
  current = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.style.visibility = i === current ? "visible" : "hidden";
    slide.setAttribute("aria-hidden", i !== current);
  });
}

showSlide(0);
arrows[0].onclick = () => showSlide(current - 1);
arrows[1].onclick = () => showSlide(current + 1);
document.querySelector(".slider").onkeydown = (event) => {
  if (event.key === "ArrowLeft") showSlide(current - 1);
  if (event.key === "ArrowRight") showSlide(current + 1);
};

// Форма заявки
const dialog = document.querySelector("dialog");
const form = dialog.querySelector("form");
const fields = form.querySelectorAll("input, textarea");
const statusLine = form.querySelector("[role=status]");

document.querySelectorAll("[data-request]").forEach((button) => {
  button.onclick = () => dialog.showModal();
});
dialog.querySelector(".close").onclick = () => dialog.close();

function getError(field) {
  const value = field.value.trim();
  if (!value) return "Заполните это поле.";

  if (field.name === "client" &&
      (!/^\p{L}+(?:[ '’-]\p{L}+)*$/u.test(value) || value.length < 2)) {
    return "Введите имя буквами, минимум две буквы.";
  }

  if (field.name === "phone") {
    const digits = value.replace(/\D/g, "");
    const format = /^\+?\d+(?:[ -]?\(\d{1,5}\))?(?:[ -]?\d+)*$/;
    if (!format.test(value) || !/^\d{10,15}$/.test(digits) ||
        (value.startsWith("+7") && digits.length !== 11) ||
        value.startsWith("+0")) {
      return "Укажите 10–15 цифр. Пример +7 (999) 123-45-67.";
    }
  }

  if (field.name === "email" &&
      (field.validity.typeMismatch || !/^[^.@]+(?:\.[^.@]+)*@[^@]+\.[a-z]{2,}$/i.test(value))) {
    return "Введите адрес в формате name@example.com.";
  }

  if (field.name === "project" && (value.length < 10 || !/\p{L}/u.test(value))) {
    return "Опишите задачу словами, минимум 10 символов.";
  }
  return "";
}

function validate(field) {
  const error = getError(field);
  field.nextElementSibling.textContent = error;
  field.setAttribute("aria-invalid", Boolean(error));
}

fields.forEach((field) => {
  const message = document.createElement("small");
  message.id = field.name + "-error";
  field.after(message);
  field.setAttribute("aria-describedby", message.id);
  field.onblur = () => validate(field);
  field.oninput = () => {
    statusLine.textContent = "";
    if (field.getAttribute("aria-invalid") === "true") validate(field);
  };
});

form.onsubmit = (event) => {
  event.preventDefault();
  fields.forEach(validate);
  const invalid = form.querySelector('[aria-invalid=true]');
  if (invalid) {
    invalid.focus();
    return;
  }

  const data = new FormData(form);
  const body = [
    "Имя: " + data.get("client").trim(),
    "Телефон: " + data.get("phone").trim(),
    "Почта: " + data.get("email").trim(),
    "О проекте: " + data.get("project").trim()
  ].join("\r\n");

  // Замените учебный адрес на рабочий перед публикацией.
  const recipient = "hello@forma.studio";
  statusLine.textContent = "Если почтовое приложение не открылось, напишите на " + recipient;
  location.href = "mailto:" + recipient + "?subject=" +
    encodeURIComponent("Заявка на проект") + "&body=" + encodeURIComponent(body);
};

// Учебное окно появляется при каждой загрузке страницы.
const cookieDialog = document.querySelector("#cookies");
cookieDialog.showModal();

cookieDialog.querySelectorAll("button").forEach(button => {
  button.onclick = () => cookieDialog.close();
});
